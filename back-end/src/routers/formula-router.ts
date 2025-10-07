import { Router } from 'express';
import FormulaController from '../controllers/formula-controller';
import { BaseRouter } from './base-router';
import Container from 'typedi';
import { validateRequest } from '../middlewares/validation-middleware';
import { createFormulaSchema, getFormulaeSchema } from '../schemas/formula-schema';
import { asyncHandler } from '../middlewares/async-handler-middleware';

export default class FormulaRouter extends BaseRouter {
    private readonly _formulaController: FormulaController;

    constructor(router: Router) {
        super('/formula', router);
        this._formulaController = Container.get(FormulaController);
        this.handleRoutes();
    }

    protected handleRoutes(): void {
        this.router.post('/create', [validateRequest(createFormulaSchema)], asyncHandler(this._formulaController.createFormula));

        this.router.get('/', [validateRequest(getFormulaeSchema)], asyncHandler(this._formulaController.getFormulae));
    }
}
