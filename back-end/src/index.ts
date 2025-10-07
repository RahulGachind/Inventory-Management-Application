import cors, { CorsOptions } from 'cors';
import express, { Application } from 'express';
import 'reflect-metadata';
import Container from 'typedi';

import AppDataSource from './configs/database-config';
import envConfig from './configs/env-config';
import CustomLogger from './configs/logger-config';
import { errorHandler } from './middlewares/error-handler-middleware';
import { logProcessTime } from './middlewares/logger-middleware';
import { CentralRouter } from './routers/central-router';

class Server {
    private _app!: Application;
    private _logger!: CustomLogger;
    private _dataSource: AppDataSource;
    private _corsOptions: CorsOptions = {
        // origin: 'http://localhost:3001',
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        // preflightContinue: false,
        // optionsSuccessStatus: 204,
    };

    constructor() {
        this._app = express();
        this._logger = new CustomLogger('APPLICATION-SERVER');
        this._dataSource = Container.get(AppDataSource);

        this._initializePrimaryMiddlewares();
        this._initializeRoutes();
        this._initializeSecondaryMiddlewares();
    }

    private _initializePrimaryMiddlewares() {
        this._app.use(express.json());
        this._app.use(express.urlencoded({ extended: true }));
        this._app.use(cors(this._corsOptions));
        this._app.use(logProcessTime);
    }

    private _initializeRoutes() {
        const centralRouter = new CentralRouter();
        this._app.use('/api', centralRouter.router);
    }

    private _initializeSecondaryMiddlewares() {
        this._app.use(errorHandler);
    }

    public run() {
        this._logger.logInfo('Attempting to start the application');

        const portNumber = envConfig.app.PORT;

        this._dataSource
            .getDataSource()
            .initialize()
            .then(() => {
                this._logger.logInfo('Successfully connected to the database!');

                this._app.listen(portNumber, (err?: any) => {
                    if (err) {
                        this._logger.logError('Could not start the server', err);
                        process.exit(1);
                    }
                    this._logger.logInfo(`Server is successfully running on port - ${portNumber}`);
                });
            })
            .catch((err) => {
                console.error(err);
                this._logger.logError('Could not connect to the database', err);
            });
    }
}

const server = new Server();
server.run();
