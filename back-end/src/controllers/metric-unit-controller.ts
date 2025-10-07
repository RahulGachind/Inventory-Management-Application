import { Service } from 'typedi';
import MetricUnitRepository from '../repositories/metric-unit-repository';
import CustomLogger from '../configs/logger-config';
import { NextFunction, Request, Response } from 'express';
import { MetricUnitDto, FilterDto } from '../models/request-models';
import { logEntry, sendResponse } from '../helpers/api-util';
import { HttpStatusCode } from '../constants/http-constants';
import { ConflictError, NotFoundError } from '../helpers/customErrors/throwable-errors';
import { neglectKeys } from '../helpers/validation/object-util';
import { buildFilterOptions } from '../helpers/repository-util';

@Service()
export default class MetricUnitController {
    private readonly _logger!: CustomLogger;

    constructor(private readonly _metricUnitRepository: MetricUnitRepository) {
        this._logger = new CustomLogger('METRIC-UNIT-CONTROLLER');
    }

    addMetricUnit = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: MetricUnitDto = request.body;
        logEntry(this._logger, request, payload);

        // save the metric unit in the database.
        const savedMetricUnit = await this._metricUnitRepository.save(payload).catch((error) => {
            // handle duplicate metric unit name
            if (error.code === 'ER_DUP_ENTRY') {
                throw new ConflictError('Metric unit name already exists', { name: 'Name already in use' });
            }
        });
        const modifiedMetricUnit = neglectKeys(savedMetricUnit || {}, ['id']);

        // send the success response
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'A new metric unit has been added successfully', modifiedMetricUnit);
    };

    updateMetricUnit = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: MetricUnitDto = request.body;
        logEntry(this._logger, request, payload);
        const { refId, name } = payload;

        // fetch and validate metric unit
        const fetchedMetricUnit = await this._metricUnitRepository.findOne({ where: { refId } });
        if (!fetchedMetricUnit) throw new NotFoundError('Metric unit is not found');

        // update request fields.
        fetchedMetricUnit.name = name!;

        // update the metric unit in the database.
        const savedMetricUnit = await this._metricUnitRepository.save(fetchedMetricUnit).catch((error) => {
            // handle duplicate metric unit name
            if (error.code === 'ER_DUP_ENTRY') {
                throw new ConflictError('Metric unit name already exists', { name: 'Name already in use' });
            }
        });
        const modifiedMetricUnit = neglectKeys(savedMetricUnit || {}, ['id']);

        // send the success response
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Metric unit has been updated successfully', modifiedMetricUnit);
    };

    /* GET methods */

    getIndividualMetricUnit = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: MetricUnitDto = request.body;
        logEntry(this._logger, request, payload);
        const { refId } = payload;

        // fetch and validate metric unit
        const fetchedMetricUnit = await this._metricUnitRepository.findOne({ where: { refId } });
        if (!fetchedMetricUnit) throw new NotFoundError('Metric unit is not found');

        // construct metri unit data.
        const modifiedMetricUnit = neglectKeys(fetchedMetricUnit || {}, ['id']);

        // send the response
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Metric unit has been fetched successfully', modifiedMetricUnit);
    };

    getMultipleMetricUnits = async (request: Request, response: Response, next: NextFunction) => {
        const payload: FilterDto = request.query;
        logEntry(this._logger, request, payload);

        // build filter
        const excludedColumns: string[] = ['id', 'refId'];
        const metricUnitColumnNames = this._metricUnitRepository.getColumnNames().filter((column) => !excludedColumns.includes(column));
        const filter = buildFilterOptions(payload, metricUnitColumnNames);

        // fetch metric unit list using the filter
        const [metricUnitList, totalCount] = await this._metricUnitRepository.findPaginatedRecords({
            ...filter,
        });
        const modifiedMetricUnitList = metricUnitList.map((metricUnit) => neglectKeys(metricUnit, ['id']));

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Metric unit list has been fetched successfully', {
            items: modifiedMetricUnitList,
            totalCount,
        });
    };
}
