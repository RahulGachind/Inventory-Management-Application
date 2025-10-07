import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { ValidatedStockModel } from '../models/entity-models';
import { ManufacturedProductEntity } from '../entities/manufactured-product-entity';
import { PickedStockEntity } from '../entities/picked-stock-entity';
import StockService from './stock-service';

@Service()
export default class PickedStockService {
    private readonly _logger!: CustomLogger;

    constructor(private readonly _stockService: StockService) {
        this._logger = new CustomLogger('PICKED-STOCK-SERVICE');
    }

    constructNewPickedStocks(validatedStocks: ValidatedStockModel[], manuProduct: ManufacturedProductEntity) {
        this._logger.logInfo('Constructing picked stocks for this manufactured product', manuProduct);

        return validatedStocks.map((item) => ({
            quantity: item.quantity,
            stock: { id: item.stock.id },
            manufacturedProduct: { id: manuProduct.id },
        }));
    }

    constructPickedStocks(pickedStocks: PickedStockEntity[]) {
        return pickedStocks.map((item) => {
            const { id, manufacturedProduct, stock, ...rest } = item;

            const modifiedStock = stock ? this._stockService.constructStock(stock) : {};

            return { ...rest, stock: modifiedStock };
        });
    }
}
