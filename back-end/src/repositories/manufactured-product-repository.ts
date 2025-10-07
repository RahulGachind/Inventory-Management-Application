import { Service } from 'typedi';
import BaseRepository from './base-repository';
import { ManufacturedProductEntity } from '../entities/manufactured-product-entity';
import { EntityNames } from '../constants/entityConstants';

@Service()
export default class ManufacturedProductRepository extends BaseRepository<ManufacturedProductEntity> {
    protected entityName: string;

    constructor() {
        super(ManufacturedProductEntity);
        this.entityName = EntityNames.MANUFACTURED_PRODUCT;
    }
}
