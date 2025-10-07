import { Router } from 'express';
import Container from 'typedi';
import RawMaterialController from '../controllers/raw-material-controller';
import { asyncHandler } from '../middlewares/async-handler-middleware';
import { validateRequest } from '../middlewares/validation-middleware';
import { individualEntitySchema } from '../schemas/common-schema';
import { addRawMaterialSchema, getMultipleRawMaterialSchema, updateRawMaterialSchema } from '../schemas/raw-material-schema';
import { BaseRouter } from './base-router';

export default class RawMaterialRouter extends BaseRouter {
    private readonly _rawMaterialController: RawMaterialController;

    constructor(router: Router) {
        super('/raw-material', router);
        this._rawMaterialController = Container.get(RawMaterialController);
        this.handleRoutes();
    }

    protected handleRoutes(): void {
        this.router.post('/add', [validateRequest(addRawMaterialSchema)], asyncHandler(this._rawMaterialController.addRawMaterial));
        this.router.put('/update', [validateRequest(updateRawMaterialSchema)], asyncHandler(this._rawMaterialController.updateRawMaterial));

        this.router.get(
            '/:refId',
            [validateRequest(individualEntitySchema('Raw material'))],
            asyncHandler(this._rawMaterialController.getIndividualRawMaterial),
        );
        this.router.get('/', [validateRequest(getMultipleRawMaterialSchema)], asyncHandler(this._rawMaterialController.getMultipleRawMaterials));
    }
}
