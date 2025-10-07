import { NextFunction, Request, Response } from 'express';
import { Service } from 'typedi';
import AppDataSource from '../configs/database-config';
import CustomLogger from '../configs/logger-config';
import { EntityNames } from '../constants/entityConstants';
import { HttpStatusCode } from '../constants/http-constants';
import { logEntry, sendResponse } from '../helpers/api-util';
import { NotFoundError } from '../helpers/customErrors/throwable-errors';
import { buildFilterOptions } from '../helpers/repository-util';
import { FormulaDto, FilterDto } from '../models/request-models';
import FormulaRepository from '../repositories/formula-repository';
import ProductDefinitionRepository from '../repositories/product-definition-repository';
import FormulaService from '../services/formula-service';
import { FormulaEntity } from '../entities/formula-entity';
import { ProductDefinitionEntity } from '../entities/product-definition-entity';

@Service()
export default class FormulaController {
    private readonly _logger: CustomLogger;

    constructor(
        private readonly _formulaRepository: FormulaRepository,
        private readonly _productDefRepository: ProductDefinitionRepository,
        private readonly _formulaService: FormulaService,
        private readonly _dataSource: AppDataSource,
    ) {
        this._logger = new CustomLogger('FORMULA-CONTROLLER');
    }

    createFormula = async (request: Request, response: Response, next: NextFunction) => {
        // get the data from the payload.
        const payload: FormulaDto = request.body;
        logEntry(this._logger, request, payload);
        const { productDefinitionId, formulaItems, formulaPrefix } = payload;

        // validate product definition details
        const fetchedProductDef = await this._productDefRepository.findOne({ where: { refId: productDefinitionId } });
        if (!fetchedProductDef) throw new NotFoundError('Product definition is not found', { productDefinitionId: 'Invalid product definition' });

        // get a new formula code.
        const formulaCode = await this._formulaService.getNextFormulaCode(formulaPrefix);

        const constructedFormulae = await this._formulaService.validateAndConstructFormulaForUpsert(formulaCode, formulaItems!);
        const modifiedFormulae = constructedFormulae.map((formula) => ({
            ...formula,
            [EntityNames.PRODUCT_DEFINITION]: { id: fetchedProductDef.id },
        }));

        // update product definition with the new formula in a single transaction.
        this._logger.logInfo('Starting the transaction');
        const queryRunner = this._dataSource.getDataSource().createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        // transaction
        try {
            // save formula
            this._logger.logInfo('Saving formula', modifiedFormulae);
            await queryRunner.manager.save(FormulaEntity, modifiedFormulae);

            // update formula in product definition.
            this._logger.logInfo('Updating formula in product definition', formulaCode);
            fetchedProductDef.formula = formulaCode;
            await queryRunner.manager.save(ProductDefinitionEntity, fetchedProductDef);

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
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Formula has been created successfully');
    };

    /* GET methods */

    getFormulae = async (request: Request, response: Response, next: NextFunction) => {
        const payload: FilterDto = request.query;
        logEntry(this._logger, request, payload);

        // build filter
        const excludedColumns: string[] = ['id', 'refId'];
        const formulaColumnNames = this._formulaRepository.getColumnNames().filter((column) => !excludedColumns.includes(column));
        const filter = buildFilterOptions(payload, formulaColumnNames);

        // fetch formula list using the filter
        const [formulaList, totalCount] = await this._formulaRepository.findPaginatedRecords({
            ...filter,
            relations: {
                rawMaterial: { metricUnit: true },
                productDefinition: true,
            },
        });
        const modifiedFormulaList = formulaList.map((formula) => this._formulaService.constructFormula(formula));

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Formula list has been fetched successfully', {
            items: modifiedFormulaList,
            totalCount,
        });
    };
}
