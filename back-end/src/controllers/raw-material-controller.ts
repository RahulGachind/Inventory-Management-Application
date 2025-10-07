import { NextFunction, Request, Response } from 'express';
import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { EntityNames } from '../constants/entityConstants';
import { HttpStatusCode } from '../constants/http-constants';
import { CommentEntity } from '../entities/comment-entity';
import { logEntry, sendResponse } from '../helpers/api-util';
import { ClientError, ConflictError, NotFoundError } from '../helpers/customErrors/throwable-errors';
import { buildFilterOptions } from '../helpers/repository-util';
import { neglectKeys } from '../helpers/validation/object-util';
import { RawMaterialDto, FilterDto } from '../models/request-models';
import MetricUnitRepository from '../repositories/metric-unit-repository';
import RawMaterialRepository from '../repositories/raw-material-repository';
import RawMaterialService from '../services/raw-material-service';
import { FindOperator, Like } from 'typeorm';

@Service()
export default class RawMaterialController {
    private readonly _logger!: CustomLogger;

    constructor(
        private readonly _rawMaterialService: RawMaterialService,
        private readonly _rawMaterialRepository: RawMaterialRepository,
        private readonly _metricUnitRepository: MetricUnitRepository,
    ) {
        this._logger = new CustomLogger('RAW-MATERIAL-CONTROLLER');
    }

    addRawMaterial = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: RawMaterialDto = request.body;
        logEntry(this._logger, request, payload);
        const { comment, metricUnit, maxStockLevel, minStockLevel } = payload;

        // fetch and validate metric unit details
        const fetchedMetricUnit = await this._metricUnitRepository.findOne({ where: { refId: metricUnit } });
        if (!fetchedMetricUnit) throw new NotFoundError('Metric unit is not found', { metricUnit: 'Invalid metric unit' });

        // constrain stock levels
        const modifiedMaxLevel = maxStockLevel ? parseFloat(maxStockLevel.toFixed(3)) : null;
        const modifiedMinLevel = parseFloat(minStockLevel!.toFixed(3));

        // save raw material to the database
        delete payload.metricUnit;
        const savedRawMaterial = await this._rawMaterialRepository
            .save({
                ...payload,
                maxStockLevel: modifiedMaxLevel,
                minStockLevel: modifiedMinLevel,
                metricUnit: { id: fetchedMetricUnit.id },
                comment: comment && comment.length ? new CommentEntity(JSON.stringify(comment)) : null,
            })
            .catch((error) => {
                // handle duplicate raw material name
                if (error.code === 'ER_DUP_ENTRY') {
                    throw new ConflictError('Raw material name already exists', { name: 'Name already in use' });
                }
            });
        const modifiedRawMaterial = neglectKeys(savedRawMaterial || {}, ['id']);

        // send the success response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'A new raw material has been added successfully', modifiedRawMaterial);
    };

    updateRawMaterial = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: RawMaterialDto = request.body;
        logEntry(this._logger, request, payload);
        const { refId, description = null, maxStockLevel = null, minStockLevel = null, name = null,  metricUnit = null, comment = null } = payload;

        // fetch and validate raw material data
        const fetchedRawMaterial = await this._rawMaterialRepository.findOne({
            where: { refId },
            relations: { metricUnit: true, comment: true },
        });
        if (!fetchedRawMaterial) throw new NotFoundError('Raw material is not found');

        // update only the requested fields.
        if (name != null) fetchedRawMaterial.name = name;
        if (description != null) fetchedRawMaterial.description = description;
        
        if (metricUnit != null) {
            // fetch and validate metric unit details
            const fetchedMetricUnit = await this._metricUnitRepository.findOne({ where: { refId: metricUnit } });
            if (!fetchedMetricUnit) throw new NotFoundError('Metric unit is not found', { metricUnit: 'Invalid metric unit' });

            fetchedRawMaterial.metricUnit = fetchedMetricUnit;
        }

        // validate and update quantity fields.
        if (minStockLevel != null) {
            const max = maxStockLevel ? maxStockLevel : fetchedRawMaterial.maxStockLevel;
            if (max && minStockLevel > max) {
                throw new ClientError('Invalid minimum stock level', { stockQuantity: 'Must be less than the maximum stock level' });
            } else {
                fetchedRawMaterial.minStockLevel = parseFloat(minStockLevel.toFixed(3));
            }
        }
        if (maxStockLevel != null) {
            const min = minStockLevel ? minStockLevel : fetchedRawMaterial.minStockLevel;
            if (maxStockLevel < min) {
                throw new ClientError('Invalid minimum stock level', { stockQuantity: 'Must be greater than the minimum stock level' });
            } else {
                fetchedRawMaterial.maxStockLevel = parseFloat(maxStockLevel.toFixed(3));
            }
        }

        // add new comment if it is not already present
        if (comment != null) {
            if (fetchedRawMaterial.comment) fetchedRawMaterial.comment.data = JSON.stringify(comment);
            else fetchedRawMaterial.comment = new CommentEntity(JSON.stringify(comment));
        }

        // update the raw material details
        const savedRawMaterial = await this._rawMaterialRepository.save(fetchedRawMaterial).catch((error) => {
            // handle duplicate raw material name
            if (error.code === 'ER_DUP_ENTRY') {
                throw new ConflictError('Raw material name already exists', { name: 'Name already in use' });
            }
        });
        const modifiedRawMaterial = neglectKeys(savedRawMaterial || {}, ['id']);

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Raw material has been updated successfully', modifiedRawMaterial);
    };

    /* GET methods */

    getIndividualRawMaterial = async (request: Request, response: Response, next: NextFunction) => {
        const payload: RawMaterialDto = request.params;
        logEntry(this._logger, request, payload);
        const { refId } = payload;

        // fetch and validate raw material details.
        const fetchedRawMaterial = await this._rawMaterialRepository.findOne({
            where: { refId },
            relations: { comment: true, metricUnit: true },
        });
        if (!fetchedRawMaterial) throw new NotFoundError('Raw material is not found');

        // properly construct raw material details.
        const modifiedRawMaterial = this._rawMaterialService.constructRawMaterial(fetchedRawMaterial);

        // send success response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Raw material details has been fetched successfully', modifiedRawMaterial);
    };

    getMultipleRawMaterials = async (request: Request, response: Response, next: NextFunction) => {
        const payload: FilterDto = request.query;
        logEntry(this._logger, request, payload);

        // build filter
        const excludedColumns: string[] = ['id', 'refId', EntityNames.COMMENT, 'lastUpdated', 'createdAt'];
        const rawMaterialColumnNames = this._rawMaterialRepository.getColumnNames().filter((column) => !excludedColumns.includes(column));
        const filter = buildFilterOptions(payload, rawMaterialColumnNames);

        // modify where filter to search in metric unit name.
        filter.where = filter.where.map((whereItem: { [s: string]: FindOperator<string> }) => {
            const [[key, value]] = Object.entries(whereItem);
            if (key === EntityNames.METRIC_UNIT) {
                return { [EntityNames.METRIC_UNIT]: { name: Like(value) } };
            } else {
                return whereItem;
            }
        });

        // fetch raw material list using the filter
        const [rawMaterialList, totalCount] = await this._rawMaterialRepository.findPaginatedRecords({
            ...filter,
            relations: { comment: true, metricUnit: true },
        });
        const modifiedRawMaterialList = rawMaterialList.map((rawMaterial) => this._rawMaterialService.constructRawMaterial(rawMaterial));

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Raw material list has been fetched successfully', {
            items: modifiedRawMaterialList,
            totalCount,
        });
    };
}
