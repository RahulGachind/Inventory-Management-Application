import { Router } from 'express';
import Container from 'typedi';
import ProductDefinitionController from '../controllers/product-definition-controller';
import { asyncHandler } from '../middlewares/async-handler-middleware';
import { validateRequest } from '../middlewares/validation-middleware';
import { individualEntitySchema } from '../schemas/common-schema';
import { addProductDefSchema, getMultipleProductDefSchema, updateProductDefSchema } from '../schemas/product-definition-schema';
import { BaseRouter } from './base-router';

export default class ProductDefinitionRouter extends BaseRouter {
    private readonly _productDefController: ProductDefinitionController;

    constructor(router: Router) {
        super('/product-definition', router);
        this._productDefController = Container.get(ProductDefinitionController);
        this.handleRoutes();
    }
    protected handleRoutes(): void {
        this.router.post('/add', [validateRequest(addProductDefSchema)], asyncHandler(this._productDefController.addProductDef));
        this.router.put('/update', [validateRequest(updateProductDefSchema)], asyncHandler(this._productDefController.updateProductDef));

        this.router.get(
            '/:refId',
            [validateRequest(individualEntitySchema('Product definition'))],
            asyncHandler(this._productDefController.getIndividualProductDef),
        );
        this.router.get('/', [validateRequest(getMultipleProductDefSchema)], asyncHandler(this._productDefController.getMultipleProductDefs));
    }
}
