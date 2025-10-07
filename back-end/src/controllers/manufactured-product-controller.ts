import { NextFunction, Request, Response } from 'express';
import { Service } from 'typedi';
import { FindOperator, In, Like } from 'typeorm';
import AppDataSource from '../configs/database-config';
import CustomLogger from '../configs/logger-config';
import { EntityNames } from '../constants/entityConstants';
import { HttpStatusCode } from '../constants/http-constants';
import { CommentEntity } from '../entities/comment-entity';
import { ManufacturedProductEntity } from '../entities/manufactured-product-entity';
import { StockEntity } from '../entities/stock-entity';
import { logEntry, sendResponse } from '../helpers/api-util';
import { ConflictError, NotAcceptableError, NotFoundError } from '../helpers/customErrors/throwable-errors';
import { buildFilterOptions } from '../helpers/repository-util';
import { ValidatedStockModel } from '../models/entity-models';
import { FilterDto, GetManufacturedProductDto, ManufacturedProductDto } from '../models/request-models';
import ManufacturedProductRepository from '../repositories/manufactured-product-repository';
import ProductDefinitionRepository from '../repositories/product-definition-repository';
import FormulaService from '../services/formula-service';
import ManufacturedProductService from '../services/manufactured-product-service';
import StockService from '../services/stock-service';
import PickedStockService from '../services/picked-stock-service';
import { PickedStockEntity } from '../entities/picked-stock-entity';

@Service()
export default class ManufacturedProductController {
    private readonly _logger!: CustomLogger;

    constructor(
        private readonly _dataSource: AppDataSource,
        private readonly _manuProductRepository: ManufacturedProductRepository,
        private readonly _productDefRepository: ProductDefinitionRepository,
        private readonly _manuProductService: ManufacturedProductService,
        private readonly _stockService: StockService,
        private readonly _formulaService: FormulaService,
        private readonly _pickedStockService: PickedStockService,
    ) {
        this._logger = new CustomLogger('MANUFACTURED-PRODUCT-CONTROLLER');
    }

    addManuProduct = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: ManufacturedProductDto = request.body;
        logEntry(this._logger, request, payload);
        let { comment, productDefinition, rawMaterialCost, manufacturingCost, selectedStocks, quantityProduced, expiryDate, totalCost, unitCost } =
            payload;

        // fetch and validate product definition
        const fetchedProductDef = await this._productDefRepository.findOne({
            where: { refId: productDefinition },
            relations: {
                formulaRawMaterials: { rawMaterial: true },
            },
        });
        if (!fetchedProductDef) throw new NotFoundError('Product definition is not found', { productDefinitionId: 'Invalid product definition' });

        // validate the availability of the selected stocks
        const validatedStocks: ValidatedStockModel[] = await this._stockService.validateStockAvailability(selectedStocks!).catch((error) => {
            // handle errors
            if (error instanceof NotFoundError) {
                throw new NotFoundError(error.message, { selectedStocks: 'One of the stock is invalid' });
            } else if (error instanceof ConflictError) {
                throw new ConflictError(error.message, { selectedStocks: error.message });
            } else {
                throw error;
            }
        });

        // check if the product's formula is satisfied by the selected stocks.
        const isSatisfied = this._formulaService.validateFormulaAgainstSelectedStocks(
            fetchedProductDef.formulaRawMaterials!,
            validatedStocks,
            quantityProduced!,
        );
        if (!isSatisfied)
            throw new NotAcceptableError("Selected stocks details doesn't match with the product definition's formula", {
                selectedStocks: "Invalid stock formulation. Selected stocks does not match with the product's formula",
            });

        const updatedStocks = this._stockService.updateStockDetails(validatedStocks);

        rawMaterialCost = rawMaterialCost ? rawMaterialCost : this._manuProductService.calculateTotalCost(validatedStocks);
        totalCost = totalCost ? totalCost : (rawMaterialCost + (manufacturingCost ?? 0)) * quantityProduced!;
        unitCost = unitCost ? unitCost : totalCost / quantityProduced!;
        const formulaUsed = fetchedProductDef.formula;
        const batchNumber = await this._manuProductService.getNextBatchNumber();

        // update stock details and add a new manufactured product data in a single transaction.
        this._logger.logInfo('Starting the transaction');
        const queryRunner = this._dataSource.getDataSource().createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        // transaction
        try {
            // update stocks
            this._logger.logInfo('Updating stocks', updatedStocks);
            await queryRunner.manager.save(StockEntity, updatedStocks);

            // create a new manufactured product.
            const newManuProduct = {
                batchNumber,
                quantityProduced,
                formulaUsed,
                expiryDate,
                rawMaterialCost: parseFloat(rawMaterialCost.toFixed(2)),
                manufacturingCost: manufacturingCost ? parseFloat(manufacturingCost.toFixed(2)) : null,
                totalCost: parseFloat(totalCost.toFixed(2)),
                unitCost: parseFloat(unitCost.toFixed(2)),
                productDefinition: { id: fetchedProductDef.id },
                comment: comment && comment.length ? new CommentEntity(JSON.stringify(comment)) : null,
            };
            this._logger.logInfo('Saving Manufactured product', newManuProduct);
            const savedManuProduct = await queryRunner.manager.save(ManufacturedProductEntity, newManuProduct);

            const pickedStocks = this._pickedStockService.constructNewPickedStocks(validatedStocks, savedManuProduct);
            await queryRunner.manager.save(PickedStockEntity, pickedStocks);

            // commit the transaction
            this._logger.logInfo('Committing the transaction');
            await queryRunner.commitTransaction();
        } catch (error) {
            this._logger.logError('Error ocurred during the transaction. Rolling it back!', error);

            // roll back the transaction
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            // release the connection
            await queryRunner.release();
        }

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Manufactured product details has been saved successfully');
    };

    /* GET methods */

    getIndividualManuProduct = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: ManufacturedProductDto = request.params;
        logEntry(this._logger, request, payload);
        const { refId } = payload;

        // fetch and validate manufactured product details from the database
        const fetchedManuProduct = await this._manuProductRepository.findOne({
            where: { refId },
            relations: {
                comment: true,
                productDefinition: true,
                pickedStocks: {
                    stock: {
                        rawMaterial: {
                            metricUnit: true,
                        },
                    },
                },
            },
        });
        if (!fetchedManuProduct) throw new NotFoundError('Manufactured product is not found');

        // properly construct product details.
        const modifiedManuProduct = await this._manuProductService.constructDetailedManuProduct(fetchedManuProduct);

        // send success response.
        sendResponse(
            this._logger,
            request,
            response,
            HttpStatusCode.OK,
            'Manufactured product details has been fetched successfully',
            modifiedManuProduct,
        );
    };

    getMultipleManuProducts = async (request: Request, response: Response, next: NextFunction) => {
        const payload: FilterDto & GetManufacturedProductDto = request.query;
        logEntry(this._logger, request, payload);
        const { category } = payload;

        // build filter
        const excludedColumns: string[] = ['id', 'refId', EntityNames.COMMENT, 'createdAt'];
        const columnNames = this._manuProductRepository.getColumnNames().filter((column) => !excludedColumns.includes(column));
        const filter = buildFilterOptions(payload, columnNames);

        // modify where filter to search in product definition name
        filter.where = filter.where.map((whereItem: { [s: string]: FindOperator<string> }) => {
            const [[key, value]] = Object.entries(whereItem);
            if (key === EntityNames.PRODUCT_DEFINITION) {
                return { key: { name: Like(value) } };
            } else {
                return whereItem;
            }
        });

        // modify where filter to add category to every filter, if sent in the request.
        if (category) {
            if (filter.where.length) {
                filter.where = filter.where.map((whereItem: { [s: string]: FindOperator<string> }) => ({
                    ...whereItem,
                    [EntityNames.PRODUCT_DEFINITION]: { category: In(category) },
                }));
            } else {
                filter.where = [{ [EntityNames.PRODUCT_DEFINITION]: { category: In(category) } }];
            }
        }

        // fetch stock list using the filter
        const [manuProductList, totalCount] = await this._manuProductRepository.findPaginatedRecords({
            ...filter,
            relations: { comment: true, productDefinition: true },
        });
        const modifiedManuProductList = manuProductList.map((stock) => this._manuProductService.constructManuProduct(stock));

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Manufactured Product list has been fetched successfully', {
            items: modifiedManuProductList,
            totalCount,
        });
    };
}
