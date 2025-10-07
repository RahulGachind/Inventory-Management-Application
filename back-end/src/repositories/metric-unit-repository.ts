import { Service } from 'typedi';
import { EntityNames } from '../constants/entityConstants';
import { MetricUnitEntity } from '../entities/metric-unit-entity';
import BaseRepository from './base-repository';

@Service()
export default class MetricUnitRepository extends BaseRepository<MetricUnitEntity> {
    protected entityName!: string;

    constructor() {
        super(MetricUnitEntity);
        this.entityName = EntityNames.METRIC_UNIT;
    }
}
