import { Service } from 'typedi';
import { EntityNames } from '../constants/entityConstants';
import { ProductDefinitionEntity } from '../entities/product-definition-entity';
import BaseRepository from './base-repository';

@Service()
export default class ProductDefinitionRepository extends BaseRepository<ProductDefinitionEntity> {
    protected entityName!: string;

    constructor() {
        super(ProductDefinitionEntity);
        this.entityName = EntityNames.PRODUCT_DEFINITION;
    }
}
