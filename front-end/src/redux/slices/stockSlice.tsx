import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Stock } from '../../utils/types/entityTypes/stockTypes';
import { SliceIdentifier } from '.';

interface StockState {
    stockList: Stock[];
}

const initialState: StockState = {
    stockList: [],
};

const StockSlice = createSlice({
    name: SliceIdentifier.STOCK,
    initialState,
    reducers: {
        setStockListRedux(state, action: PayloadAction<Stock[]>) {
            state.stockList = action.payload;
        },
    },
});

export const { setStockListRedux } = StockSlice.actions;
export const stockReducer = StockSlice.reducer;
