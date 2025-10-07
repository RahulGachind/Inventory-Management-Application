import { Router } from 'express';
import Container from 'typedi';
import { asyncHandler } from '../middlewares/async-handler-middleware';
import { validateRequest } from '../middlewares/validation-middleware';
import { BaseRouter } from '../routers/base-router';
import { ParticipantController } from './participant-controller';
import { addParticipantSchema, getMultipleParticipantSchema, updateParticipantSchema } from './participant-schema';

export default class ParticipantRouter extends BaseRouter {
    private readonly _participantController: ParticipantController;

    constructor(router: Router) {
        super('/participant', router);
        this._participantController = Container.get(ParticipantController);
        this.handleRoutes();
    }

    protected handleRoutes(): void {
        this.router.post('/add', [validateRequest(addParticipantSchema)], asyncHandler(this._participantController.addParticipant));
        this.router.put('/update', [validateRequest(updateParticipantSchema)], asyncHandler(this._participantController.updateParticipant));
        this.router.get('/', [validateRequest(getMultipleParticipantSchema)], asyncHandler(this._participantController.getMultipleParticipants));
    }
}
