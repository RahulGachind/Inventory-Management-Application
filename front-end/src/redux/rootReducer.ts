import { combineReducers } from '@reduxjs/toolkit';
import { SliceIdentifier } from './slices';
import { alertReducer } from './slices/alertSlice';
import { appReducer } from './slices/appSlice';
import { userReducer } from './slices/userSlice';
import { metricUnitReducer } from './slices/metricUnitSlice';
import { supplierReducer } from './slices/supplierSlice';
import { rawMaterialReducer } from './slices/rawMaterialSlice';
import { productDefinitionReducer } from './slices/productDefinitionSlice';
import { stockReducer } from './slices/stockSlice';

export const rootReducer = combineReducers({
    [SliceIdentifier.APP]: appReducer,
    [SliceIdentifier.ALERT]: alertReducer,
    [SliceIdentifier.USER]: userReducer,
    [SliceIdentifier.METRIC_UNIT]: metricUnitReducer,
    [SliceIdentifier.SUPPLIER]: supplierReducer,
    [SliceIdentifier.RAW_MATERIAL]: rawMaterialReducer,
    [SliceIdentifier.STOCK]: stockReducer,
    [SliceIdentifier.PRODUCT_DEFINITION]: productDefinitionReducer,
});
