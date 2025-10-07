import { NextFunction, Request, Response } from 'express';
import { Service } from 'typedi';
import VaultNutApiManager from '../configs/axios-config';
import CustomLogger from '../configs/logger-config';
import { HttpStatusCode } from '../constants/http-constants';
import { sendResponse } from '../helpers/api-util';
import CircuitBreaker from 'opossum';

@Service()
export default class TestController {
    private readonly _logger!: CustomLogger;

    constructor(private readonly _vaultNutApi: VaultNutApiManager) {
        this._logger = new CustomLogger('TEST-CONTROLLER');
    }

    testGet = async (request: Request, res: Response, next: NextFunction) => {
        const fetchData = async () => {
            const response = await this._vaultNutApi.vaultNutRetryAxios.get('/bill/');
            return response.data;
        };

        const breaker = new CircuitBreaker(fetchData, {
            timeout: 2000,
        });
        breaker.on('open', () => {
            this._logger.logInfo('Breaker opened');
        });
        breaker.fallback(() => {
            return ['bills'];
        });

        try {
            const result = await breaker.fire();
            console.log(result);

            sendResponse(this._logger, request, res, HttpStatusCode.OK, 'Something', result);
        } catch (error) {
            this._logger.logError('Some error occurred', error);
            next(error);
        }

        // fetchData();

        // const { default: pRetry } = await import('p-retry');
        // pRetry(fetchData, {
        //     randomize: true,
        //     retries: 3,
        //     onFailedAttempt: (error) => {
        //         this._logger.logError('Retry error?', error);
        //     },
        // })
        //     .then((then) => this._logger.logInfo('', then))
        //     .catch((err) => this._logger.logInfo('', err));
    };
}
