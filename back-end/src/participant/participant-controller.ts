import { NextFunction, Request, Response } from 'express';
import CustomLogger from '../configs/logger-config';
import ParticipantRepository from './participant-repo';
import { ParticipantDto } from '.';
import { logEntry, sendResponse } from '../helpers/api-util';
import MetricUnitRepository from '../repositories/metric-unit-repository';
import { ConflictError, NotFoundError } from '../helpers/customErrors/throwable-errors';
import { CommentEntity } from '../entities/comment-entity';
import { neglectKeys } from '../helpers/validation/object-util';
import { HttpStatusCode } from '../constants/http-constants';
import { FilterDto } from '../models/request-models';
import { EntityNames } from '../constants/entityConstants';
import { buildFilterOptions } from '../helpers/repository-util';
import { FindOperator, Like } from 'typeorm';
import CommentService from '../services/comment-service';
import { Service } from 'typedi';

@Service()
export class ParticipantController {
    private readonly _logger!: CustomLogger;

    constructor(
        private readonly _participantRepository: ParticipantRepository,
        private readonly _metricUnitRepository: MetricUnitRepository,
        private readonly _commentService: CommentService,
    ) {
        this._logger = new CustomLogger('PARTICIPANT-CONTROLLER');
    }

    // adds a new Participant into the database.
    addParticipant = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: ParticipantDto = request.body;
        logEntry(this._logger, request, payload);
        const { activity, comment } = payload;

        // fetch and validate activity details
        const fetchedMetricUnit = await this._metricUnitRepository.findOne({ where: { refId: activity } });
        if (!fetchedMetricUnit) throw new NotFoundError('activity is not found', { activity: 'Invalid activity' });

        // save the Participant.
        const savedParticipant = await this._participantRepository
            .save({
                ...payload,
                activity: { id: fetchedMetricUnit.id },
                comment: comment && comment.length ? new CommentEntity(JSON.stringify(comment)) : null,
            })
            .catch((error) => {
                // handle duplicate Participant name
                if (error.code === 'ER_DUP_ENTRY') {
                    throw new ConflictError('Participant name already exists', { name: 'Name already in use' });
                }
            });
        const modifiedParticipant = neglectKeys(savedParticipant || {}, ['id']);

        // send the success response
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'A new participant has been added successfully', modifiedParticipant);
    };

    updateParticipant = async (request: Request, response: Response, next: NextFunction) => {
        // get the payload from the request.
        const payload: ParticipantDto = request.body;
        logEntry(this._logger, request, payload);
        const {
            refId,
            comment = null,
            description = null,
            email = null,
            name = null,
            phoneNumber = null,
            activity = null,
            category = null,
            otherActivity = null,
            otherCategory = null,
            otherStatus = null,
            status = null,
        } = payload;

        // fetch and validate supplier data
        const fetchedParticipant = await this._participantRepository.findOne({
            where: { refId },
            relations: { comment: true, activity: true },
        });
        if (!fetchedParticipant) throw new NotFoundError('Participant is not found');

        // update only the requested fields.
        if (name != null) fetchedParticipant.name = name;
        if (description != null) fetchedParticipant.description = description;
        if (email != null) fetchedParticipant.email = email;
        if (category != null) fetchedParticipant.category = category;
        if (phoneNumber != null) fetchedParticipant.phoneNumber = phoneNumber;
        if (otherActivity != null) fetchedParticipant.otherActivity = otherActivity;
        if (otherCategory != null) fetchedParticipant.otherCategory = otherCategory;
        if (status != null) fetchedParticipant.status = status;
        if (otherStatus != null) fetchedParticipant.otherStatus = otherStatus;
        if (activity != null) {
            // fetch and validate metric unit details
            const fetchedMetricUnit = await this._metricUnitRepository.findOne({ where: { refId: activity } });
            if (!fetchedMetricUnit) throw new NotFoundError('Activity is not found', { metricUnit: 'Invalid activity' });

            fetchedParticipant.activity = fetchedMetricUnit;
        }
        // add new comment if it is not already present
        if (comment != null) {
            if (fetchedParticipant.comment) fetchedParticipant.comment.data = JSON.stringify(comment);
            else fetchedParticipant.comment = new CommentEntity(JSON.stringify(comment));
        }

        // update the supplier details
        const savedParticipant = await this._participantRepository.save(fetchedParticipant).catch((error) => {
            // handle duplicate supplier name
            if (error.code === 'ER_DUP_ENTRY') {
                throw new ConflictError('Participant name already exists', { name: 'Name already in use' });
            }
        });
        const modifiedParticipant = neglectKeys(savedParticipant || {}, ['id']);

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Participant has been updated successfully', modifiedParticipant);
    };

    getMultipleParticipants = async (request: Request, response: Response, next: NextFunction) => {
        const payload: FilterDto = request.query;
        logEntry(this._logger, request, payload);

        // build filter
        const excludedColumns: string[] = ['id', 'refId', EntityNames.COMMENT, 'lastUpdated', 'createdAt'];
        const columnNames = this._participantRepository.getColumnNames().filter((column) => !excludedColumns.includes(column));
        const filter = buildFilterOptions(payload, columnNames);

        // modify where filter to search in metric unit name.
        filter.where = filter.where.map((whereItem: { [s: string]: FindOperator<string> }) => {
            const [[key, value]] = Object.entries(whereItem);
            if (key === 'activity') {
                return { ['activity']: { name: Like(value) } };
            } else {
                return whereItem;
            }
        });

        // fetch raw material list using the filter
        const [participantList, totalCount] = await this._participantRepository.findPaginatedRecords({
            ...filter,
            relations: { comment: true, activity: true },
        });
        const modifiedParticipantList = participantList.map((participant) => {
            // destructure data.
            const { id, comment, activity, ...rest } = participant;

            // parse comments
            const parsedComment = this._commentService.parseComments(comment);

            // construct metric unit details
            const modifiedActivity = neglectKeys(activity || {}, ['id']);

            return { ...rest, comment: parsedComment, activity: modifiedActivity };
        });

        // send the response.
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Participant list has been fetched successfully', {
            items: modifiedParticipantList,
            totalCount,
        });
    };
}
