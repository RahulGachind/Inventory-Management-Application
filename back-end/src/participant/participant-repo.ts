import { Service } from 'typedi';
import { ParticipantEntity } from "../entities/participant-entity";
import BaseRepository from '../repositories/base-repository';

@Service()
export default class ParticipantRepository extends BaseRepository<ParticipantEntity> {
    protected entityName!: string;

    constructor() {
        super(ParticipantEntity);
        this.entityName = 'participant';
    }
}
