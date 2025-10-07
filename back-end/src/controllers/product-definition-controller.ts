import { NextFunction, Request, Response } from 'express';
import { Service } from 'typedi';
import { FindOperator, In } from 'typeorm';
import CustomLogger from '../configs/logger-config';
import { EntityNames } from '../constants/entityConstants';
import { HttpStatusCode } from '../constants/http-constants';
import { CommentEntity } from '../entities/comment-entity';
import { logEntry, sendResponse } from '../helpers/api-util';
import { ConflictError, NotFoundError } from '../helpers/customErrors/throwable-errors';
import { buildFilterOptions } from '../helpers/repository-util';
import { neglectKeys } from '../helpers/validation/object-util';
import { FilterDto, FormulaDto, GetProductDefinitionDto, ProductDefinitionDto } from '../models/request-models';
import ProductDefinitionRepository from '../repositories/product-definition-repository';
import RawMaterialRepository from '../repositories/raw-material-repository';
import FormulaService from '../services/formula-service';
import ProductDefinitionService from '../services/product-definition-service';

@Service()
export default class ProductDefinitionController {
    private readonly _logger!: CustomLogger;

    constructor(
        private readonly _productDefService: ProductDefinitionService,
        private readonly _productDefRepository: ProductDefinitionRepository,
        private readonly _rawMaterialRepository: RawMaterialRepository,
        private readonly _formulaService: FormulaService,
    ) {
        this._logger = new CustomLogger('PRODUCT-DEFINITION-CONTROLLER');
    }

    addProductDef = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: ProductDefinitionDto & FormulaDto = request.body;
        logEntry(this._logger, request, payload);
        const { category, comment, formulaItems, formulaPrefix } = payload;

        // generate product tag.
        const productTag = await this._productDefService.getNextProductTag(category!);

        // generate formula code.
        const formulaCode = await this._formulaService.getNextFormulaCode(formulaPrefix);

        // construct raw materials list suitable for product definition
        const modifiedRawMaterials = await this._formulaService.validateAndConstructFormulaForUpsert(formulaCode, formulaItems!);

        // save the new product definition.
        const savedProductDefinition = await this._productDefRepository
            .save({
                ...payload,
                productTag,
                formula: formulaCode,
                formulaRawMaterials: modifiedRawMaterials,
                comment: comment && comment.length ? new CommentEntity(JSON.stringify(comment)) : null,
            })
            .catch((error) => {
                // handle duplicate raw material name
                if (error.code === 'ER_DUP_ENTRY') {
                    throw new ConflictError('Product definition name already exists', { name: 'Name already in use' });
                }
            });
        const modifiedProductDefinition = neglectKeys(savedProductDefinition || {}, ['id']);

        // send the success response.
        sendResponse(
            this._logger,
            request,
            response,
            HttpStatusCode.OK,
            'A new product definition has been created successfully',
            modifiedProductDefinition,
        );
    };

    updateProductDef = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: ProductDefinitionDto = request.body;
        logEntry(this._logger, request, payload);
        const { refId, description = null, category = null, name = null, comment = null } = payload;

        // fetch and validate the product definition
        const fetchedProductDef = await this._productDefRepository.findOne({
            where: { refId },
            relations: {
                comment: true,
                manufacturedProducts: true,
            },
        });
        if (!fetchedProductDef) throw new NotFoundError('Product definition is not found');

        // update only the requested fields.
        if (name != null) fetchedProductDef.name = name;
        if (description != null) fetchedProductDef.description = description;
        if (category != null) {
            fetchedProductDef.category = category;
            fetchedProductDef.productTag = await this._productDefService.getNextProductTag(category);
        }

        // add new comment if it is not already present
        if (comment != null) {
            if (fetchedProductDef.comment) fetchedProductDef.comment.data = JSON.stringify(comment);
            else fetchedProductDef.comment = new CommentEntity(JSON.stringify(comment));
        }

        // update the product definition details
        const savedProductDef = await this._productDefRepository.save(fetchedProductDef).catch((error) => {
            // handle duplicate product definition name
            if (error.code === 'ER_DUP_ENTRY') {
                throw new ConflictError('Product definition name already exists', { name: 'Name already in use' });
            }
        });
        const modifiedProductDef = neglectKeys(savedProductDef || {}, ['id']);

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Product definition has been updated successfully', modifiedProductDef);
    };

    /* GET methods */

    getIndividualProductDef = async (request: Request, response: Response, next: NextFunction) => {
        const payload: ProductDefinitionDto = request.params;
        logEntry(this._logger, request, payload);
        const { refId } = payload;

        // fetch and validate the product definition
        const fetchedProductDef = await this._productDefRepository.findOne({
            where: { refId },
            relations: {
                comment: true,
                manufacturedProducts: true,
            },
        });
        if (!fetchedProductDef) throw new NotFoundError('Product definition is not found');

        // properly construct product definition details.
        const modifiedProductDefinition = await this._productDefService.constructProductDef(fetchedProductDef);

        // send success response.
        sendResponse(
            this._logger,
            request,
            response,
            HttpStatusCode.OK,
            'Product definition details has been fetched successfully',
            modifiedProductDefinition,
        );
    };

    getMultipleProductDefs = async (request: Request, response: Response, next: NextFunction) => {
        const payload: FilterDto & GetProductDefinitionDto = request.query;
        logEntry(this._logger, request, payload);
        const { category } = payload;

        // build filter
        const excludedColumns: string[] = ['id', 'refId', 'category', EntityNames.COMMENT, 'lastUpdated', 'createdAt'];
        const productDefColumnNames = this._productDefRepository.getColumnNames().filter((column) => !excludedColumns.includes(column));
        const filter = buildFilterOptions(payload, productDefColumnNames);

        // modify where filter to add category to every filter if sent in the request.
        if (category) {
            if (filter.where.length) {
                filter.where = filter.where.map((whereItem: { [s: string]: FindOperator<string> }) => ({ ...whereItem, category: In(category) }));
            } else {
                filter.where = [{ category: In(category) }];
            }
        }

        // fetch product definition list using the filter
        const [productDefList, totalCount] = await this._productDefRepository.findPaginatedRecords({
            ...filter,
            relations: {
                comment: true,
            },
        });
        const modifiedProductDefList = await Promise.all(productDefList.map((productDef) => this._productDefService.constructProductDef(productDef)));

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Product definition list has been fetched successfully', {
            items: modifiedProductDefList,
            totalCount,
        });
    };
}
