import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SliceIdentifier } from '.';
import { ProductDefinition } from '../../utils/types/entityTypes/productDefType';

interface ProductDefinitionState {
    productDefinitionList: ProductDefinition[];
}

const initialState: ProductDefinitionState = {
    productDefinitionList: [],
};

const ProductDefinitionSlice = createSlice({
    name: SliceIdentifier.PRODUCT_DEFINITION,
    initialState,
    reducers: {
        setProductDefListRedux(state, action: PayloadAction<ProductDefinition[]>) {
            state.productDefinitionList = action.payload;
        },
    },
});

export const { setProductDefListRedux } = ProductDefinitionSlice.actions;
export const productDefinitionReducer = ProductDefinitionSlice.reducer;
