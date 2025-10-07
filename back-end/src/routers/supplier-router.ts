import { Router } from 'express';
import Container from 'typedi';
import { SupplierController } from '../controllers/supplier-controller';
import { asyncHandler } from '../middlewares/async-handler-middleware';
import { validateRequest } from '../middlewares/validation-middleware';
import { individualEntitySchema } from '../schemas/common-schema';
import { addSupplierSchema, getMultipleSupplierSchema, updateSupplierSchema } from '../schemas/supplier-schema';
import { BaseRouter } from './base-router';

export default class SupplierRouter extends BaseRouter {
    private readonly _supplierController: SupplierController;

    constructor(router: Router) {
        super('/supplier', router);
        this._supplierController = Container.get(SupplierController);
        this.handleRoutes();
    }

    protected handleRoutes(): void {
        this.router.post('/add', [validateRequest(addSupplierSchema)], asyncHandler(this._supplierController.addSupplier));
        this.router.put('/update', [validateRequest(updateSupplierSchema)], asyncHandler(this._supplierController.updateSupplier));
        this.router.delete(
            '/:refId',
            [validateRequest(individualEntitySchema('Supplier'))],
            asyncHandler(this._supplierController.deleteIndividualSupplier),
        );

        this.router.get(
            '/:refId',
            [validateRequest(individualEntitySchema('Supplier'))],
            asyncHandler(this._supplierController.getIndividualSupplier),
        );
        this.router.get('/', [validateRequest(getMultipleSupplierSchema)], asyncHandler(this._supplierController.getMultipleSuppliers));
    }
}
