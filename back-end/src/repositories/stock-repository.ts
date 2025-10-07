import { Service } from 'typedi';
import { EntityNames } from '../constants/entityConstants';
import { StockEntity } from '../entities/stock-entity';
import BaseRepository from './base-repository';

@Service()
export default class StockRepository extends BaseRepository<StockEntity> {
    protected entityName!: string;

    constructor() {
        super(StockEntity);
        this.entityName = EntityNames.STOCK;
    }
}
