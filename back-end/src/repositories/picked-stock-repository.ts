import { Service } from 'typedi';
import { EntityNames } from '../constants/entityConstants';
import { PickedStockEntity } from '../entities/picked-stock-entity';
import BaseRepository from './base-repository';

@Service()
export default class PickedStockRepository extends BaseRepository<PickedStockEntity> {
    protected entityName: string;

    constructor() {
        super(PickedStockEntity);
        this.entityName = EntityNames.PICKED_STOCK;
    }
}
