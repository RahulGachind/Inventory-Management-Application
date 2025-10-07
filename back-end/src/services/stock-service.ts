import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { StockStatus } from '../constants/type-constants';
import { RawMaterialEntity } from '../entities/raw-material-entity';
import { StockEntity } from '../entities/stock-entity';
import { ConflictError, NotFoundError } from '../helpers/customErrors/throwable-errors';
import { SelectedStockModel, ValidatedStockModel } from '../models/entity-models';
import StockRepository from '../repositories/stock-repository';
import CommentService from './comment-service';
import RawMaterialService from './raw-material-service';
import SupplierService from './supplier-service';

@Service()
export default class StockService {
    private readonly _logger: CustomLogger;

    constructor(
        private readonly _stockRepository: StockRepository,
        private readonly _commentService: CommentService,
        private readonly _supplierService: SupplierService,
        private readonly _rawMaterialService: RawMaterialService,
    ) {
        this._logger = new CustomLogger('STOCK-SERVICE');
    }

    async getNextStockCode() {
        this._logger.logInfo('Generating new stock code');

        // fetch last stock code from the database
        const lastStock = await this._stockRepository.findAll({ take: 1, order: { id: 'DESC' } });

        // update count based on last stock's existence.
        const count = lastStock[0] ? parseInt(lastStock[0].stockCode.split('_').at(-1) || '0') + 1 : 1;

        // construct and return new stock code.
        return ['STK', String(count).padStart(6, '0')].join('_');
    }

    constructStock(stock: StockEntity) {
        const { id, comment, supplier, rawMaterial, ...rest } = stock;

        // parse comments
        const parsedComment = this._commentService.parseComments(comment);

        // construct supplier details
        const modifiedSupplier = supplier ? this._supplierService.constructSupplier(supplier) : {};

        // construct raw material details
        const modifiedRawMaterial = rawMaterial ? this._rawMaterialService.constructRawMaterial(rawMaterial) : {};

        // construct and return the stock details.
        return { ...rest, comment: parsedComment, supplier: modifiedSupplier, rawMaterial: modifiedRawMaterial };
    }

    // gets the stocks that are associated with the raw material and update their statuses based on the new stock's quantity
    // return the updated stocks and the status.
    async getAffectedStocksAndStatus(rawMaterial: RawMaterialEntity, stockQuantity: number, isRawMaterialChanged = false) {
        const { id, minStockLevel, maxStockLevel } = rawMaterial;

        // get all the stocks with the raw material.
        let stocksByRawMaterial = await this._stockRepository.findAll({ where: { rawMaterial: { id } } });

        // get the cumulative quantity and modify the status.
        let quantitySum = stocksByRawMaterial.reduce((sum: number, stock) => {
            sum += stock.stockQuantity;
            return sum;
        }, 0);

        // if the raw material has been altered subtract the quantity else add.
        if (isRawMaterialChanged) {
            quantitySum -= stockQuantity;
        } else {
            quantitySum += stockQuantity;
        }

        let status: string = StockStatus.AVAILABLE;
        if (maxStockLevel && quantitySum > maxStockLevel) status = StockStatus.SURPLUS;
        if (minStockLevel && quantitySum < minStockLevel) status = StockStatus.DEFICIT;

        stocksByRawMaterial = stocksByRawMaterial.map((stock) => ({ ...stock, status }));

        return { affectedStocks: stocksByRawMaterial, status };
    }

    async validateStockAvailability(selectedStocks: SelectedStockModel[]): Promise<ValidatedStockModel[]> {
        const validatedStocks: ValidatedStockModel[] = [];

        for (const stock of selectedStocks) {
            const { stock: stockId, quantity } = stock;

            // fetch and validate stock details in the database.
            const fetchedStock = await this._stockRepository.findOne({
                where: { refId: stockId },
                relations: {
                    rawMaterial: { metricUnit: true },
                },
            });
            if (!fetchedStock) throw new NotFoundError(`${stockId} is not found`);

            // validate stock quantity.
            const { stockQuantity, stockCode, rawMaterial } = fetchedStock;
            if (quantity > stockQuantity) {
                throw new ConflictError(
                    `Stock Shortage! ${stockCode} has about ${stockQuantity} ${rawMaterial.metricUnit.name} in stock. It does not have the required ${quantity} ${rawMaterial.metricUnit.name}`,
                );
            }

            // append validated data to the list.
            validatedStocks.push({ stock: fetchedStock, rawMaterial, quantity });
        }

        return validatedStocks;
    }

    updateStockDetails(validatedStocks: ValidatedStockModel[]): StockEntity[] {
        return validatedStocks.map((validatedStockItem) => {
            const {
                stock,
                rawMaterial: { minStockLevel, maxStockLevel },
                quantity,
            } = validatedStockItem;

            // update quantity
            const updatedQuantity = stock.stockQuantity - quantity;

            // update status
            let updatedStatus: string = StockStatus.AVAILABLE;
            if (maxStockLevel && updatedQuantity > maxStockLevel) updatedStatus = StockStatus.SURPLUS;
            if (minStockLevel && minStockLevel > updatedQuantity) updatedStatus = StockStatus.DEFICIT;

            // return updated stock details
            return { ...stock, status: updatedStatus, stockQuantity: parseFloat(updatedQuantity.toFixed(3)) };
        });
    }
}
