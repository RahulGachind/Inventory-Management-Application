import { Router } from 'express';
import Container from 'typedi';
import StockController from '../controllers/stock-controller';
import { asyncHandler } from '../middlewares/async-handler-middleware';
import { validateRequest } from '../middlewares/validation-middleware';
import { individualEntitySchema } from '../schemas/common-schema';
import { addStockSchema, getMultipleStocksSchema, updateStockSchema } from '../schemas/stock-schema';
import { BaseRouter } from './base-router';

export default class StockRouter extends BaseRouter {
    private readonly _stockController: StockController;

    constructor(router: Router) {
        super('/stock', router);
        this._stockController = Container.get(StockController);
        this.handleRoutes();
    }

    protected handleRoutes(): void {
        this.router.post('/add', [validateRequest(addStockSchema)], asyncHandler(this._stockController.addStock));
        this.router.put('/update', [validateRequest(updateStockSchema)], asyncHandler(this._stockController.updateStock));
        this.router.delete('/:refId', [validateRequest(individualEntitySchema('Stock'))], asyncHandler(this._stockController.deleteIndividualStock));

        this.router.get('/:refId', [validateRequest(individualEntitySchema('Stock'))], asyncHandler(this._stockController.getIndividualStock));
        this.router.get('/', [validateRequest(getMultipleStocksSchema)], asyncHandler(this._stockController.getMultipleStocks));
    }
}
