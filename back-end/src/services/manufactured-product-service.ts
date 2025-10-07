import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import ManufacturedProductRepository from '../repositories/manufactured-product-repository';
import { ValidatedStockModel } from '../models/entity-models';
import { ManufacturedProductEntity } from '../entities/manufactured-product-entity';
import ProductDefinitionService from './product-definition-service';
import CommentService from './comment-service';
import { neglectKeys } from '../helpers/validation/object-util';
import { EntityNames } from '../constants/entityConstants';
import PickedStockService from './picked-stock-service';

@Service()
export default class ManufacturedProductService {
    private readonly _logger!: CustomLogger;

    constructor(
        private readonly _manuProductRepository: ManufacturedProductRepository,
        private readonly _productDefinitionService: ProductDefinitionService,
        private readonly _commentService: CommentService,
        private readonly _pickedStockService: PickedStockService,
    ) {
        this._logger = new CustomLogger('MANUFACTURED-PRODUCT-SERVICE');
    }

    async getNextBatchNumber() {
        this._logger.logInfo('Generating new batch number');

        const prefix = 'BAT';

        // construct today's date
        const newDate = new Date();
        const todayDate = [
            newDate.getDate().toString().padStart(2, '0'),
            (newDate.getMonth() + 1).toString().padStart(2, '0'),
            newDate.getFullYear(),
        ].join('');

        // fetch the last manufactured product from the database.
        const lastManuProduct = await this._manuProductRepository.findAll({ take: 1, order: { id: 'DESC' } });

        // get the count of today's batch.
        // default to first batch.
        let count = 1;
        if (lastManuProduct.length) {
            const { batchNumber } = lastManuProduct[0];
            if (batchNumber.includes(todayDate)) {
                count = parseInt(batchNumber.split('_').at(-1) || '0') + 1;
            }
        }

        // return the constructed batch number.
        return [prefix, todayDate, count].join('_');
    }

    constructManuProduct(manuProduct: ManufacturedProductEntity) {
        const { id, comment, productDefinition, ...rest } = manuProduct;

        // parse comments
        const parsedComment = this._commentService.parseComments(comment);

        // construct product definition details
        const modifiedProductDef = neglectKeys(productDefinition, ['id', EntityNames.COMMENT, 'formulaRawMaterials']);

        // return constructed manufactured product
        return { ...rest, comment: parsedComment, productDefinition: modifiedProductDef };
    }

    async constructDetailedManuProduct(manuProduct: ManufacturedProductEntity) {
        const { id, comment, productDefinition, pickedStocks, ...rest } = manuProduct;

        // parse comments
        const parsedComment = this._commentService.parseComments(comment);

        // construct product definition details
        const modifiedProductDef = productDefinition ? await this._productDefinitionService.constructProductDef(productDefinition) : {};

        // construct picked stocks
        const modifiedPickedStocks = this._pickedStockService.constructPickedStocks(pickedStocks ?? []);

        // return constructed manufactured product
        return { ...rest, comment: parsedComment, productDefinition: modifiedProductDef, pickedStocks: modifiedPickedStocks };
    }

    // calculate the total cost of stocks that are used in manufacturing a single product.
    calculateTotalCost(validatedStocks: ValidatedStockModel[]): number {
        let totalCost = 0;
        validatedStocks.forEach((validatedStockItem) => {
            const { stock, quantity } = validatedStockItem;

            totalCost += stock.costPerUnit * quantity;
        });

        return parseFloat(totalCost.toFixed(2));
    }
}
