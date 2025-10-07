import { DataSource } from 'typeorm';
import envConfig from './env-config';
import { Service } from 'typedi';

@Service()
export default class AppDataSource {
    private _dataSource: DataSource;

    constructor() {
        const isProd = envConfig.environment?.trim() === "production";  
        
        this._dataSource = new DataSource({
            type: 'mysql',
            host: envConfig.database.DB_HOST,
            port: envConfig.database.DB_PORT,
            username: envConfig.database.DB_USERNAME,
            password: envConfig.database.DB_PASSWORD,
            database: envConfig.database.DB_NAME,
            synchronize: true,
            logging: false,
            entities: [isProd ? 'dist/entities/**/*.js' : 'src/entities/**/*.ts'],
        });
    }
    
    getDataSource(): DataSource {
        return this._dataSource;
    }
}
