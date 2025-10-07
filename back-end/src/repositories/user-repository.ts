import { Service } from 'typedi';
import { EntityNames } from '../constants/entityConstants';
import { UserEntity } from '../entities/user-entity';
import BaseRepository from './base-repository';

@Service()
export default class UserRepository extends BaseRepository<UserEntity> {
    protected entityName!: string;

    constructor() {
        super(UserEntity);
        this.entityName = EntityNames.USER;
    }
}
