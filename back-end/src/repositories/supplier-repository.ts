import { Service } from 'typedi';
import { EntityNames } from '../constants/entityConstants';
import { SupplierEntity } from '../entities/supplier-entity';
import BaseRepository from './base-repository';

@Service()
export default class SupplierRepository extends BaseRepository<SupplierEntity> {
    protected entityName!: string;

    constructor() {
        super(SupplierEntity);
        this.entityName = EntityNames.SUPPLIER;
    }
}
