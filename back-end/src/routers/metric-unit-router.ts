import { Router } from 'express';
import Container from 'typedi';
import MetricUnitController from '../controllers/metric-unit-controller';
import { asyncHandler } from '../middlewares/async-handler-middleware';
import { validateRequest } from '../middlewares/validation-middleware';
import { filterSchema, individualEntitySchema } from '../schemas/common-schema';
import { addMetricUnitSchema, updateMetricUnitSchema } from '../schemas/metric-unit-schema';
import { BaseRouter } from './base-router';

export default class MetricUnitRouter extends BaseRouter {
    private readonly _metricUnitController: MetricUnitController;

    constructor(router: Router) {
        super('/metric-unit', router);
        this._metricUnitController = Container.get(MetricUnitController);
        this.handleRoutes();
    }

    protected handleRoutes(): void {
        this.router.post('/add', [validateRequest(addMetricUnitSchema)], asyncHandler(this._metricUnitController.addMetricUnit));
        this.router.put('/update', [validateRequest(updateMetricUnitSchema)], asyncHandler(this._metricUnitController.updateMetricUnit));

        this.router.get(
            '/:refId',
            [validateRequest(individualEntitySchema('Metric unit'))],
            asyncHandler(this._metricUnitController.getIndividualMetricUnit),
        );
        this.router.get('/', [validateRequest(filterSchema)], asyncHandler(this._metricUnitController.getMultipleMetricUnits));
    }
}
