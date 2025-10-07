import * as dotenv from 'dotenv';
import { readFileSync } from 'fs';

dotenv.config({ path: `.env.${process.env.NODE_ENV || 'development'}` });

const envConfig = {
    app: {
        PORT: process.env.PORT || 3000,
    },
    database: {
        DB_HOST: process.env.DB_HOST,
        DB_PORT: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
        DB_USERNAME: process.env.DB_USERNAME,
        // DB_PASSWORD: readFileSync(process.env.DB_PASSWORD ?? '', 'utf-8')?.trim() ?? process.env.DB_PASSWORD,
        DB_PASSWORD: process.env.DB_PASSWORD,
        DB_NAME: process.env.DB_NAME,
    },
    jwt: {
        // SECRET_KEY: readFileSync(process.env.JWT_SECRET_KEY ?? '', 'utf-8')?.trim(),
        SECRET_KEY: process.env.JWT_SECRET_KEY,
        ISSUER: process.env.JWT_ISSUER,
    },
    storage: {
        FILE_PATH: process.env.FILE_STORAGE_PATH,
        ENCRYPTED_FILE_PATH: process.env.ENCRYPTED_FILE_PATH,
    },
    fileEncryption: {
        KEY: Buffer.from(process.env.FILE_ENCRYPTION_KEY || '', 'hex'),
        IV: Buffer.from(process.env.FILE_ENCRYPTION_IV || '', 'hex'),
    },
    hash: {
        // salt: Buffer.from(readFileSync(process.env.SALT ?? '', 'utf-8')?.trim() || 'inventory'),
        salt: Buffer.from(process.env.SALT || 'inventory'),
    },
    environment: process.env.NODE_ENV,
};

export default envConfig;
