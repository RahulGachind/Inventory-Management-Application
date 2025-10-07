import { Router } from 'express';
import TestController from '../controllers/test-controller';
import { BaseRouter } from './base-router';
import { asyncHandler } from '../middlewares/async-handler-middleware';
import { Service } from 'typedi';

@Service()
export default class TestRouter extends BaseRouter {
    constructor(router: Router, private readonly _testController: TestController) {
        super('/test', router);
        this.handleRoutes();
    }

    protected handleRoutes(): void {
        this.router.get('/', asyncHandler(this._testController.testGet))
    }
}
