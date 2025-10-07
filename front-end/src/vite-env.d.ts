interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    readonly VITE_ENCRYPTION_KEY: string;
    readonly VITE_JWT_SECRET_KEY: string;
    readonly VITE_JWT_ISSUER: string;
    readonly VITE_FILE_ENCRYPTION_KEY: string;
    readonly VITE_FILE_ENCRYPTION_IV: string;
}

interface ImportMeta {
    readonly env:ImportMetaEnv
}