import { NextFunction, Request, Response } from 'express';
import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { EntityNames } from '../constants/entityConstants';
import { HttpStatusCode } from '../constants/http-constants';
import { CommentEntity } from '../entities/comment-entity';
import { logEntry, sendResponse } from '../helpers/api-util';
import { ConflictError, NotFoundError } from '../helpers/customErrors/throwable-errors';
import { buildFilterOptions } from '../helpers/repository-util';
import { neglectKeys } from '../helpers/validation/object-util';
import { SupplierDto, FilterDto } from '../models/request-models';
import SupplierRepository from '../repositories/supplier-repository';
import SupplierService from '../services/supplier-service';

@Service()
export class SupplierController {
    private readonly _logger!: CustomLogger;

    constructor(private readonly _supplierService: SupplierService, private readonly _supplierRepository: SupplierRepository) {
        this._logger = new CustomLogger('SUPPLIER-CONTROLLER');
    }

    // adds a new supplier into the database.
    addSupplier = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: SupplierDto = request.body;
        logEntry(this._logger, request, payload);
        const { comment } = payload;

        // save the supplier.
        const savedSupplier = await this._supplierRepository
            .save({
                ...payload,
                comment: comment && comment.length ? new CommentEntity(JSON.stringify(comment)) : null,
            })
            .catch((error) => {
                // handle duplicate supplier name
                if (error.code === 'ER_DUP_ENTRY') {
                    throw new ConflictError('Supplier name already exists', { name: 'Name already in use' });
                }
            });
        const modifiedSupplier = neglectKeys(savedSupplier || {}, ['id']);

        // send the success response
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'A new supplier has been added successfully', modifiedSupplier);
    };

    updateSupplier = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: SupplierDto = request.body;
        logEntry(this._logger, request, payload);
        const {
            refId,
            postalCode = null,
            address = null,
            comment = null,
            contactPerson = null,
            description = null,
            email = null,
            name = null,
            phoneNumber = null,
        } = payload;

        // fetch and validate supplier data
        const fetchedSupplier = await this._supplierRepository.findOne({
            where: { refId },
            relations: { comment: true },
        });
        if (!fetchedSupplier) throw new NotFoundError('Supplier is not found');

        // update only the requested fields.
        if (name != null) fetchedSupplier.name = name;
        if (description != null) fetchedSupplier.description = description;
        if (email != null) fetchedSupplier.email = email;
        if (contactPerson != null) fetchedSupplier.contactPerson = contactPerson;
        if (phoneNumber != null) fetchedSupplier.phoneNumber = phoneNumber;
        if (address != null) fetchedSupplier.address = address;
        if (postalCode != null) fetchedSupplier.postalCode = postalCode;

        // add new comment if it is not already present
        if (comment != null) {
            if (fetchedSupplier.comment) fetchedSupplier.comment.data = JSON.stringify(comment);
            else fetchedSupplier.comment = new CommentEntity(JSON.stringify(comment));
        }

        // update the supplier details
        const savedSupplier = await this._supplierRepository.save(fetchedSupplier).catch((error) => {
            // handle duplicate supplier name
            if (error.code === 'ER_DUP_ENTRY') {
                throw new ConflictError('Supplier name already exists', { name: 'Name already in use' });
            }
        });
        const modifiedSupplier = neglectKeys(savedSupplier || {}, ['id']);

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Supplier has been updated successfully', modifiedSupplier);
    };

    deleteIndividualSupplier = async (request: Request, response: Response, next: NextFunction) => {
        const payload: SupplierDto = request.params;
        logEntry(this._logger, request, payload);
        const { refId } = payload;

        // delete the stock and validate the results.
        const deleteResults = await this._supplierRepository.delete({ refId });
        if (deleteResults.affected === 0) {
            throw new NotFoundError('Supplier is not found');
        }

        // send success response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Supplier has been deleted successfully');
    };

    /* GET methods */

    getIndividualSupplier = async (request: Request, response: Response, next: NextFunction) => {
        const payload: SupplierDto = request.params;
        logEntry(this._logger, request, payload);
        const { refId } = payload;

        // fetch and validate supplier details.
        const fetchedSupplier = await this._supplierRepository.findOne({
            where: { refId },
            relations: { comment: true },
        });
        if (!fetchedSupplier) throw new NotFoundError('Supplier is not found');

        // properly construct supplier details.
        const modifiedSupplier = this._supplierService.constructSupplier(fetchedSupplier);

        // send success response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Supplier details has been fetched successfully', modifiedSupplier);
    };

    getMultipleSuppliers = async (request: Request, response: Response, next: NextFunction) => {
        const payload: FilterDto = request.query;
        logEntry(this._logger, request, payload);

        // build filter
        const excludedColumns: string[] = ['id', 'refId', EntityNames.COMMENT, 'lastUpdated', 'createdAt'];
        const supplierColumnNames = this._supplierRepository.getColumnNames().filter((column) => !excludedColumns.includes(column));
        const filter = buildFilterOptions(payload, supplierColumnNames);

        // fetch supplier list using the filter
        const [supplierList, totalCount] = await this._supplierRepository.findPaginatedRecords({
            ...filter,
            relations: { comment: true },
        });
        const modifiedSupplierList = supplierList.map((supplier) => this._supplierService.constructSupplier(supplier));

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Supplier list has been fetched successfully', {
            items: modifiedSupplierList,
            totalCount,
        });
    };
}
