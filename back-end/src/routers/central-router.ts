import { Router } from 'express';
import AuthRouter from './auth-router';
import { BaseRouter } from './base-router';
// import Container from 'typedi';
// import AuthMiddleware from '../middlewares/auth-middleware';
import Container from 'typedi';
import TestController from '../controllers/test-controller';
import ParticipantRouter from '../participant/participant-router';
import FormulaRouter from './formula-router';
import ManufacturedProductRouter from './manufactured-product-router';
import MetricUnitRouter from './metric-unit-router';
import ProductDefinitionRouter from './product-definition-router';
import RawMaterialRouter from './raw-material-router';
import StockRouter from './stock-router';
import SupplierRouter from './supplier-router';
import TestRouter from './test-router';

class CentralRouter {
    public router!: Router;
    private _routeHandlerList!: BaseRouter[];
    // private _authMiddleware: AuthMiddleware;
    // private _publicRoutes;

    constructor() {
        // this._authMiddleware = Container.get(AuthMiddleware);
        // this._publicRoutes = ['/auth'];
        this.router = Router();
        this._routeHandlerList = [];
        this._initializeRoutes();
    }

    private _initializeRoutes() {
        // declare new router instances
        const authRouter = Router();
        const supplierRouter = Router();
        const rawMaterialRouter = Router();
        const stockRouter = Router();
        const productDefRouter = Router();
        const formulaRouter = Router();
        const manuProductRouter = Router();
        const metricUnitRouter = Router();
        const participantRouter = Router();
        const testRouter = Router();

        // add router instances to a list
        this._routeHandlerList.push(
            new AuthRouter(authRouter),
            new SupplierRouter(supplierRouter),
            new RawMaterialRouter(rawMaterialRouter),
            new StockRouter(stockRouter),
            new ProductDefinitionRouter(productDefRouter),
            new FormulaRouter(formulaRouter),
            new ManufacturedProductRouter(manuProductRouter),
            new MetricUnitRouter(metricUnitRouter),
            new ParticipantRouter(participantRouter),
            new TestRouter(testRouter, Container.get(TestController)),
        );

        // add each router to the central router
        this._routeHandlerList.forEach((routeHandler) => {
            // validate token for protected routes
            // const { path } = routeHandler;
            // if (this._publicRoutes.includes(path)) {
            this.router.use(routeHandler.path, routeHandler.router);
            // } else {
            //     this.router.use(routeHandler.path, this._authMiddleware.verifyToken, routeHandler.router);
            // }
        });
    }
}

export { CentralRouter };

