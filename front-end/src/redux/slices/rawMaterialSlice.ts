import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RawMaterial } from '../../utils/types/entityTypes/rawMaterialTypes';
import { SliceIdentifier } from '.';

interface RawMaterialState {
    rawMaterialList: RawMaterial[];
}

const initialState: RawMaterialState = {
    rawMaterialList: [],
};

const RawMaterialSlice = createSlice({
    name: SliceIdentifier.RAW_MATERIAL,
    initialState,
    reducers: {
        setRawMaterialListRedux(state, action: PayloadAction<RawMaterial[]>) {
            state.rawMaterialList = action.payload;
        },
    },
});

export const { setRawMaterialListRedux } = RawMaterialSlice.actions;
export const rawMaterialReducer = RawMaterialSlice.reducer;
