import { createBrowserRouter } from 'react-router-dom';
import './App.css';
import GlobalErrorPage from './pages/error/GlobalErrorPage';
import NotFoundPage from './pages/error/NotFoundPage';
import AccountSettings from './pages/private/AccountSettings/AccountSettings';
import Home from './pages/private/Home/Home';
import { RawMaterialHome } from './pages/private/Inventory/RawMaterial';
import { StockHome } from './pages/private/Inventory/Stock';
import {
    AddManufacturedProduct,
    ManufacturedProductHome,
    ViewManufacturedProduct,
} from './pages/private/Product/ManufacturedProduct';
import {
    AddProductDefinition,
    ProductDefinitionHome,
    ViewProductDefinition,
} from './pages/private/Product/ProductDefinition';
import RootLayout from './pages/private/RootLayout/RootLayout';
import { SupplierHome } from './pages/private/Supplier';
import { ManufacturedProductRoutes, PrivateRoutes, ProductDefRoutes } from './utils/constants/routeConstants';

export const rootRouter = createBrowserRouter([
    {
        path: '/',
        element: <RootLayout />,
        // Look more into this error-element
        errorElement: <GlobalErrorPage />,
        children: [
            {
                index: true,
                element: <Home />,
            },
            {
                path: PrivateRoutes.HOME,
                element: <Home />,
            },
            {
                path: PrivateRoutes.ACCOUNT_SETTINGS,
                element: <AccountSettings />,
            },
            {
                path: PrivateRoutes.SUPPLIER,
                element: <SupplierHome />,
            },

            /* inventory routes */

            {
                path: PrivateRoutes.RAW_MATERIAl,
                element: <RawMaterialHome />,
            },
            {
                path: PrivateRoutes.STOCK,
                element: <StockHome />,
            },

            /* Product routes */

            {
                path: ProductDefRoutes.HOME,
                element: <ProductDefinitionHome />,
            },
            {
                path: ProductDefRoutes.ADD,
                element: <AddProductDefinition />,
            },
            {
                path: ProductDefRoutes.VIEW,
                element: <ViewProductDefinition />,
            },

            {
                path: ManufacturedProductRoutes.HOME,
                element: <ManufacturedProductHome />,
            },
            {
                path: ManufacturedProductRoutes.ADD,
                element: <AddManufacturedProduct />,
            },
            {
                path: ManufacturedProductRoutes.VIEW,
                element: <ViewManufacturedProduct />,
            },
        ],
    },
    {
        path: '*',
        element: <NotFoundPage />,
    },
]);
