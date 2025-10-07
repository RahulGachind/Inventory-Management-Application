/* Routes of this application */

// params used in the URL.
export const UrlParams = Object.freeze({
    PRODUCT_DEFINITION_ID: 'productDefID',
    MANUFACTURED_PRODUCT_ID:'manuProductID',
});

// actual routes
export const PublicRoutes = Object.freeze({
    LOGIN: '/login',
    SIGN_UP: '/sign-up',
});

export const PrivateRoutes = Object.freeze({
    HOME: '/home',
    ACCOUNT_SETTINGS: '/account-settings',
    SUPPLIER: '/supplier',
    RAW_MATERIAl: '/raw-material',
    STOCK: '/stock',
    PRODUCT_DEFINITION: '/product-definition',
    MANUFACTURED_PRODUCT: '/manufactured-product'
});

export const ProductDefRoutes = Object.freeze({
    HOME: PrivateRoutes.PRODUCT_DEFINITION,
    ADD: `${PrivateRoutes.PRODUCT_DEFINITION}/add`,
    VIEW: `${PrivateRoutes.PRODUCT_DEFINITION}/:${UrlParams.PRODUCT_DEFINITION_ID}`,
});



export const ManufacturedProductRoutes = Object.freeze({
    HOME: PrivateRoutes.MANUFACTURED_PRODUCT,
    ADD: `${PrivateRoutes.MANUFACTURED_PRODUCT}/add`,
    VIEW: `${PrivateRoutes.MANUFACTURED_PRODUCT}/:${UrlParams.MANUFACTURED_PRODUCT_ID}`,
});
