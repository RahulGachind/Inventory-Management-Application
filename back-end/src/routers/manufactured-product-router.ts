import { Router } from 'express';
import { BaseRouter } from './base-router';
import ManufacturedProductController from '../controllers/manufactured-product-controller';
import Container from 'typedi';
import { validateRequest } from '../middlewares/validation-middleware';
import { individualEntitySchema } from '../schemas/common-schema';
import { asyncHandler } from '../middlewares/async-handler-middleware';
import { addManuProductSchema, getMultipleManuProductSchema } from '../schemas/manufactured-product-schema';

export default class ManufacturedProductRouter extends BaseRouter {
    private readonly _manuProductController: ManufacturedProductController;

    constructor(router: Router) {
        super('/manufactured-product', router);
        this._manuProductController = Container.get(ManufacturedProductController);
        this.handleRoutes();
    }

    protected handleRoutes(): void {
        this.router.post('/add', [validateRequest(addManuProductSchema)], asyncHandler(this._manuProductController.addManuProduct));

        this.router.get(
            '/:refId',
            [validateRequest(individualEntitySchema('Manufactured product'))],
            asyncHandler(this._manuProductController.getIndividualManuProduct),
        );
        this.router.get('/', [validateRequest(getMultipleManuProductSchema)], asyncHandler(this._manuProductController.getMultipleManuProducts));
    }
}
