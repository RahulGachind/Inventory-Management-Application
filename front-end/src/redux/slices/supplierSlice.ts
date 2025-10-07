import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Supplier } from '../../utils/types/entityTypes/supplierTypes';
import { SliceIdentifier } from '.';

interface SupplierState {
    supplierList: Supplier[];
}

const initialState: SupplierState = {
    supplierList: [],
};

const SupplierSlice = createSlice({
    name: SliceIdentifier.SUPPLIER,
    initialState,
    reducers: {
        setSupplierListReducer(state, action: PayloadAction<Supplier[]>) {
            state.supplierList = action.payload;
        },
    },
});

export const { setSupplierListReducer } = SupplierSlice.actions;
export const supplierReducer = SupplierSlice.reducer;
