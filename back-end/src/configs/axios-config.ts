import axios, { AxiosInstance } from 'axios';
import axiosRetry from 'axios-retry';
import CustomLogger from './logger-config';
import { Service } from 'typedi';
import { fullJitterDelay } from '../helpers/api-util';

@Service()
export default class VaultNutApiManager {
    private readonly _logger: CustomLogger;
    vaultNutRetryAxios!: AxiosInstance;

    constructor() {
        this._logger = new CustomLogger('VAULTNUT-MICROSERVICE-API');
        this.initiateRetryMechanism();
    }

    private initiateRetryMechanism() {
        this.vaultNutRetryAxios = axios.create({
            baseURL: 'http://localhost:3000/api',
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        axiosRetry(this.vaultNutRetryAxios, {
            onMaxRetryTimesExceeded: (error, retryCount) => {
                this._logger.logWarn('Retry Count - on max times retry exceeded', retryCount);
                // this._logger.logError('max retry times exceeded error', error);
            },
            onRetry: (retryCount, _, requestConfig) => {
                this._logger.logWarn('Retry Count - on retry', retryCount);
                // this._logger.logInfo('Retry Config - on retry', requestConfig);
            },
            retries: 50,
            retryDelay: fullJitterDelay,
        });
    }
}
