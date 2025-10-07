import { Service } from 'typedi';
import { EntityNames } from '../constants/entityConstants';
import { RawMaterialEntity } from '../entities/raw-material-entity';
import BaseRepository from './base-repository';

@Service()
export default class RawMaterialRepository extends BaseRepository<RawMaterialEntity> {
    protected entityName!: string;

    constructor() {
        super(RawMaterialEntity);
        this.entityName = EntityNames.RAW_MATERIAL;
    }
}
