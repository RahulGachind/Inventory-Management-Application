/* ALL API ENDPOINTS */

// api resource names
const Resources = {
    AUTH: 'auth',
    SUPPLIER: 'supplier',
    RAW_MATERIAL: 'raw-material',
    METRIC_UNIT: 'metric-unit',
    STOCK: 'stock',
    PRODUCT_DEFINITION: 'product-definition',
    FORMULA: 'formula',
    MANUFACTURED_PRODUCT:'manufactured-product'
};

export const AuthEndPoints = {
    CHECK_USER: `${Resources.AUTH}/check-user`,
    LOGIN: `${Resources.AUTH}/login`,
    SIGN_UP: `${Resources.AUTH}/sign-up`,
};

export const SupplierEndPoints = {
    GET: `${Resources.SUPPLIER}/`,
    ADD: `${Resources.SUPPLIER}/add`,
    UPDATE: `${Resources.SUPPLIER}/update`,
    DELETE: `${Resources.SUPPLIER}/`,
};

export const RawMaterialEndPoints = {
    GET: `${Resources.RAW_MATERIAL}/`,
    ADD: `${Resources.RAW_MATERIAL}/add`,
    UPDATE: `${Resources.RAW_MATERIAL}/update`,
};

export const MetricUnitEndPoints = {
    GET: `${Resources.METRIC_UNIT}/`,
    ADD: `${Resources.METRIC_UNIT}/add`,
    UPDATE: `${Resources.METRIC_UNIT}/update`,
};

export const StockEndPoints = {
    GET: `${Resources.STOCK}/`,
    ADD: `${Resources.STOCK}/add`,
    UPDATE: `${Resources.STOCK}/update`,
    DELETE: `${Resources.STOCK}/`,
};

export const FormulaEndPoints = {
    GET: `${Resources.FORMULA}/`,
    CREATE: `${Resources.FORMULA}/create`,
};

export const ProductDefEndPoints = {
    GET: `${Resources.PRODUCT_DEFINITION}/`,
    ADD: `${Resources.PRODUCT_DEFINITION}/add`,
    UPDATE: `${Resources.PRODUCT_DEFINITION}/update`,
};


export const ManufacturedProductEndPoints = {
    GET: `${Resources.MANUFACTURED_PRODUCT}/`,
    ADD: `${Resources.MANUFACTURED_PRODUCT}/add`,
    UPDATE: `${Resources.MANUFACTURED_PRODUCT}/update`,
};