import { NextFunction, Request, Response } from 'express';
import { Service } from 'typedi';
import { FindOperator, Like } from 'typeorm';
import CustomLogger from '../configs/logger-config';
import { EntityNames } from '../constants/entityConstants';
import { HttpStatusCode } from '../constants/http-constants';
import { StockStatus } from '../constants/type-constants';
import { CommentEntity } from '../entities/comment-entity';
import { logEntry, sendResponse } from '../helpers/api-util';
import { NotFoundError } from '../helpers/customErrors/throwable-errors';
import { buildFilterOptions } from '../helpers/repository-util';
import { neglectKeys } from '../helpers/validation/object-util';
import { StockDto, FilterDto } from '../models/request-models';
import RawMaterialRepository from '../repositories/raw-material-repository';
import StockRepository from '../repositories/stock-repository';
import SupplierRepository from '../repositories/supplier-repository';
import StockService from '../services/stock-service';
import { StockEntity } from '../entities/stock-entity';

@Service()
export default class StockController {
    private readonly _logger: CustomLogger;

    constructor(
        private readonly _stockRepository: StockRepository,
        private readonly _stockService: StockService,
        private readonly _rawMaterialRepository: RawMaterialRepository,
        private readonly _supplierRepository: SupplierRepository,
    ) {
        this._logger = new CustomLogger('STOCK-CONTROLLER');
    }

    addStock = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: StockDto = request.body;
        logEntry(this._logger, request, payload);
        let { comment, stockQuantity, costPerUnit, purchaseCost, supplier, rawMaterial } = payload;

        // fetch and validate raw material
        const fetchedRawMaterial = await this._rawMaterialRepository.findOne({ where: { refId: rawMaterial } });
        if (!fetchedRawMaterial) throw new NotFoundError('Raw material does not exist', { rawMaterial: 'Invalid raw material' });

        // fetch and validate supplier details if it is not sent in the request.
        let fetchedSupplier;
        if (supplier) {
            fetchedSupplier = await this._supplierRepository.findOne({ where: { refId: supplier } });
            if (!fetchedSupplier) throw new NotFoundError('Supplier does not exist', { supplier: 'Invalid supplier' });
        }

        // generate new stock code if it is not sent in the request.
        const stockCode = await this._stockService.getNextStockCode();

        // calculate cost per unit if it is not sent in the request.
        let updatedCostPerUnit = costPerUnit;
        if (!costPerUnit) {
            updatedCostPerUnit = purchaseCost! / stockQuantity!;
        }
        updatedCostPerUnit = parseFloat(updatedCostPerUnit!.toFixed(2));

        // calculate purchase cost if it is not sent in the request.
        let updatedPurchaseCost = purchaseCost;
        if (!purchaseCost) {
            updatedPurchaseCost = costPerUnit! * stockQuantity!;
        }
        updatedPurchaseCost = parseFloat(updatedPurchaseCost!.toFixed(2));

        // get the new stock status and the affected stock details due to addition in the stock quantity for the same raw material.
        const { affectedStocks, status } = await this._stockService.getAffectedStocksAndStatus(fetchedRawMaterial, stockQuantity!);

        // construct the stock to be saved.
        const newStock = {
            ...payload,
            stockQuantity: parseFloat(stockQuantity!.toFixed(3)),
            costPerUnit: updatedCostPerUnit,
            purchaseCost: updatedPurchaseCost,
            stockCode,
            status,
            supplier: fetchedSupplier ? { id: fetchedSupplier.id } : null,
            rawMaterial: { id: fetchedRawMaterial.id },
            comment: comment && comment.length ? new CommentEntity(JSON.stringify(comment)) : null,
        };

        // add the stock to the database and update the affected stocks
        const savedStocks = await this._stockRepository.saveMultiple([...affectedStocks, newStock]);
        const modifiedStocks = savedStocks.map((stock) => neglectKeys(stock || {}, ['id']));

        // send the success response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Stock has been added to the inventory successfully', modifiedStocks);
    };

    updateStock = async (request: Request, response: Response, next: NextFunction) => {
        //     // get the payload from the request.
        const payload: StockDto = request.body;
        logEntry(this._logger, request, payload);
        let { refId, comment = null, stockQuantity = null, costPerUnit = null, purchaseCost = null, supplier = null, rawMaterial = null } = payload;

        // fetch and validate raw material data
        const fetchedStock = await this._stockRepository.findOne({
            where: { refId },
            relations: { rawMaterial: true, supplier: true, comment: true },
        });
        if (!fetchedStock) throw new NotFoundError('Stock is not found');

        // update only the requested fields.
        if (costPerUnit != null) fetchedStock.costPerUnit = costPerUnit;
        if (purchaseCost != null) fetchedStock.purchaseCost = purchaseCost;
        if (stockQuantity != null) fetchedStock.stockQuantity = stockQuantity;

        if (supplier != null) {
            // fetch and validate supplier details
            const fetchedSupplier = await this._supplierRepository.findOne({ where: { refId: supplier } });
            if (!fetchedSupplier) throw new NotFoundError('Supplier is not found', { supplier: 'Invalid supplier' });

            fetchedStock.supplier = fetchedSupplier;
        }

        let rawMaterialAffectedStocks: StockEntity[] = [];
        if (rawMaterial != null) {
            const { affectedStocks } = await this._stockService.getAffectedStocksAndStatus(
                fetchedStock.rawMaterial,
                fetchedStock.stockQuantity,
                true,
            );
            rawMaterialAffectedStocks = affectedStocks;

            // fetch and validate raw material details
            const fetchedRawMaterial = await this._rawMaterialRepository.findOne({ where: { refId: rawMaterial } });
            if (!fetchedRawMaterial) throw new NotFoundError('Raw material is not found', { rawMaterial: 'Invalid raw material' });

            fetchedStock.rawMaterial = fetchedRawMaterial;
        }

        // add new comment if it is not already present
        if (comment != null) {
            if (fetchedStock.comment) fetchedStock.comment.data = JSON.stringify(comment);
            else fetchedStock.comment = new CommentEntity(JSON.stringify(comment));
        }

        // get the new stock status and the affected stock details due to addition in the stock quantity for the same raw material.
        // in the case of different raw material, use the existing quantity.
        let quantityAffectedStocks: StockEntity[] = [];
        if (stockQuantity != null) {
            const { affectedStocks, status } = await this._stockService.getAffectedStocksAndStatus(fetchedStock.rawMaterial, stockQuantity!);

            fetchedStock.status = status;
            quantityAffectedStocks = affectedStocks;
        } else if (rawMaterial != null) {
            const { affectedStocks, status } = await this._stockService.getAffectedStocksAndStatus(
                fetchedStock.rawMaterial,
                fetchedStock.stockQuantity!,
            );

            fetchedStock.status = status;
            quantityAffectedStocks = affectedStocks;
        }

        // add the stock to the database and update the affected stocks
        const savedStocks = await this._stockRepository.saveMultiple([...quantityAffectedStocks, fetchedStock]);
        const modifiedStocks = savedStocks.map((stock) => neglectKeys(stock || {}, ['id']));

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Stock has been updated successfully', modifiedStocks);
    };

    deleteIndividualStock = async (request: Request, response: Response, next: NextFunction) => {
        const payload: StockDto = request.params;
        logEntry(this._logger, request, payload);
        const { refId } = payload;

        // delete the stock and validate the results.
        const deleteResults = await this._stockRepository.delete({ refId });
        if (deleteResults.affected === 0) {
            throw new NotFoundError('Stock is not found');
        }

        // send success response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Stock has been deleted successfully');
    };

    /* GET methods */

    getIndividualStock = async (request: Request, response: Response, next: NextFunction) => {
        const payload: StockDto = request.params;
        logEntry(this._logger, request, payload);
        const { refId } = payload;

        // fetch and validate stock details.
        const fetchedStock = await this._stockRepository.findOne({
            where: { refId },
            relations: { comment: true, supplier: true, rawMaterial: { metricUnit: true } },
        });
        if (!fetchedStock) throw new NotFoundError('Stock is not found');

        // properly construct stock details.
        const modifiedStock = this._stockService.constructStock(fetchedStock);

        // send success response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Stock details has been fetched successfully', modifiedStock);
    };

    getMultipleStocks = async (request: Request, response: Response, next: NextFunction) => {
        const payload: FilterDto & StockDto = request.query;
        logEntry(this._logger, request, payload);
        const { status, rawMaterial: rawMaterialID, supplier: supplierID } = payload;

        // build filter
        const excludedColumns: string[] = ['id', 'refId', EntityNames.COMMENT, 'lastUpdated', 'createdAt'];
        const stockColumns = this._stockRepository.getColumnNames().filter((column) => !excludedColumns.includes(column));
        const filter = buildFilterOptions(payload, stockColumns);

        // modify where filter to search in supplier name and raw material.
        filter.where = filter.where.map((whereItem: { [s: string]: FindOperator<string> }) => {
            const [[key, value]] = Object.entries(whereItem);
            if (key === EntityNames.SUPPLIER) {
                return { [key]: { ...(supplierID ? { uuid: supplierID } : { name: Like(value) }) } };
            } else if (key === EntityNames.RAW_MATERIAL) {
                return { [key]: { ...(rawMaterialID ? { uuid: rawMaterialID } : { name: Like(value) }) } };
            } else {
                return whereItem;
            }
        });

        // modify order filter to work with relations
        filter.order = Object.entries(filter.order ?? {}).reduce((obj: Record<string, any>, item) => {
            const [key, value] = item;
            if (key === EntityNames.SUPPLIER || EntityNames.RAW_MATERIAL) {
                obj[key] = { name: value };
            } else {
                obj[key] = value;
            }

            return obj;
        }, {});

        // modify where filter to add status to every filter, if sent in the request.
        if (status) {
            if (filter.where.length) {
                filter.where = filter.where.map((whereItem: { [s: string]: FindOperator<string> }) => ({ ...whereItem, status }));
            } else {
                filter.where = [{ status }];
            }
        }

        // fetch stock list using the filter
        const [stockList, totalCount] = await this._stockRepository.findPaginatedRecords({
            ...filter,
            relations: { comment: true, supplier: true, rawMaterial: { metricUnit: true } },
        });
        const modifiedStockList = stockList.map((stock) => this._stockService.constructStock(stock));

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Stock list has been fetched successfully', {
            items: modifiedStockList,
            totalCount,
        });
    };
}
