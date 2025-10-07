import {
    DeepPartial,
    DeleteResult,
    EntityPropertyNotFoundError,
    EntityTarget,
    FindManyOptions,
    FindOneOptions,
    FindOptionsWhere,
    ObjectLiteral,
    Repository,
} from 'typeorm';
import CustomLogger from '../configs/logger-config';
import AppDataSource from '../configs/database-config';
import Container from 'typedi';
import { UnprocessableEntityError } from '../helpers/customErrors/throwable-errors';

export default abstract class BaseRepository<T extends ObjectLiteral> {
    private _dataSource: AppDataSource;
    protected repository!: Repository<T>;
    protected logger!: CustomLogger;
    protected abstract entityName: string;

    protected constructor(public entity: EntityTarget<T>) {
        this._dataSource = Container.get(AppDataSource);
        this.repository = this._dataSource.getDataSource().getRepository(entity);
        this.logger = new CustomLogger('REPOSITORY');
    }

    getColumnNames(): string[] {
        const metadata = this._dataSource.getDataSource().getMetadata(this.entity);
        return metadata.columns.map((column) => column.propertyName);
    }

    async findAll(findOptions?: FindManyOptions<T>): Promise<T[]> {
        try {
            this.logger.logInfo(
                `Fetching ${this.entityName}{(s) from the database using this filter: `,
                findOptions ? (Object.keys(findOptions).length ? findOptions : 'all') : 'all',
            );

            const fetchedEntities = await this.repository.find(findOptions);

            this.logger.logInfo(`Successfully fetched ${this.entityName}(s) from the database`, fetchedEntities);
            return fetchedEntities;
        } catch (error) {
            this.logger.logError(`Error has been caught while fetching ${this.entityName}(s) from the database`, error);

            if (error instanceof EntityPropertyNotFoundError) {
                throw new UnprocessableEntityError('One of the columns to be searched does not exist');
            }
            throw error;
        }
    }

    async findPaginatedRecords(findOptions?: FindManyOptions<T>): Promise<[T[], number]> {
        try {
            this.logger.logInfo(
                `Fetching ${this.entityName}(s) from the database using this filter: `,
                findOptions ? (Object.keys(findOptions).length ? findOptions : 'all') : 'all',
            );
            const [data, totalCount] = await this.repository.findAndCount(findOptions);

            this.logger.logInfo(`Successfully fetched ${this.entityName}(s) from the database`, [data, totalCount]);
            return [data, totalCount];
        } catch (error) {
            this.logger.logError(`Error has been caught while fetching ${this.entityName}(s) from the database`, error);

            if (error instanceof EntityPropertyNotFoundError) {
                throw new UnprocessableEntityError('One of the columns to be searched does not exist');
            } else {
                throw error;
            }
        }
    }

    async findOne(findOptions: FindOneOptions<T>): Promise<T | null> {
        try {
            this.logger.logInfo(`Fetching ${this.entityName} from the database using this filter`, JSON.stringify(findOptions));

            const fetchedEntity = await this.repository.findOne(findOptions);

            this.logger.logInfo(`Successfully fetched ${this.entityName} from the database`, fetchedEntity);
            return fetchedEntity ?? null;
        } catch (error) {
            this.logger.logError(`Error has been caught while fetching ${this.entityName} from the database`, error);

            if (error instanceof EntityPropertyNotFoundError) {
                throw new UnprocessableEntityError('One of the columns to be searched does not exist');
            } else {
                throw error;
            }
        }
    }

    async save(entity: DeepPartial<T>): Promise<T> {
        try {
            this.logger.logInfo(`Saving ${this.entityName} to the database`, entity);

            const savedEntity = await this.repository.save(entity);

            this.logger.logInfo(`Successfully saved ${this.entityName} to the database`, savedEntity);
            return savedEntity;
        } catch (error) {
            this.logger.logError(`Error has been caught while saving ${this.entityName} to the database`, error);
            throw error;
        }
    }

    async saveMultiple(entity: DeepPartial<T>[]): Promise<T[]> {
        try {
            this.logger.logInfo(`Saving ${this.entityName} to the database`, entity);

            const savedEntity = await this.repository.save(entity);

            this.logger.logInfo(`Successfully saved ${this.entityName} to the database`, savedEntity);
            return savedEntity;
        } catch (error) {
            this.logger.logError(`Error has been caught while saving ${this.entityName} to the database`, error);
            throw error;
        }
    }

    async delete(criteria: number[] | number | string | FindOptionsWhere<T>): Promise<DeleteResult> {
        try {
            this.logger.logInfo(`Deleting ${this.entityName} from the database using ID(s)`, criteria);

            const deleteResult = await this.repository.delete(criteria);

            this.logger.logInfo(`Successfully deleted ${this.entityName}(s) from the database`);
            return deleteResult;
        } catch (error) {
            this.logger.logError(`Error has been caught while deleting ${this.entityName}(s) from the database`, error);
            throw error;
        }
    }
}
