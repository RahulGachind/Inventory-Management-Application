import { Service } from 'typedi';
import { EntityNames } from '../constants/entityConstants';
import { FormulaEntity } from '../entities/formula-entity';
import BaseRepository from './base-repository';

@Service()
export default class FormulaRepository extends BaseRepository<FormulaEntity> {
    protected entityName!: string;

    constructor() {
        super(FormulaEntity);
        this.entityName = EntityNames.FORMULA;
    }
}
