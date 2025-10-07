import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DefaultSubTitle } from '../../utils/constants/appConstants';
import { SliceIdentifier } from '.';

interface AppState {
    subTitle: string;
    isLoading: boolean;
    fetchLoading: boolean;
    activeLoaders: number;
}

const initialState: AppState = {
    subTitle: DefaultSubTitle,
    isLoading: false,
    fetchLoading: false,
    activeLoaders: 0,
};

const AppSlice = createSlice({
    name: SliceIdentifier.APP,
    initialState,
    reducers: {
        setSubTitle(state, action: PayloadAction<string>) {
            state.subTitle = action.payload;
        },
        setLoading(state, action: PayloadAction<boolean>) {
            if (action.payload) {
                state.isLoading = action.payload;
                state.activeLoaders += 1;
            } else if (state.activeLoaders === 1) {
                state.isLoading = action.payload;
                state.activeLoaders = 0;
            } else {
                state.activeLoaders -= 1;
            }
            
        },
        setFetchLoading(state, action: PayloadAction<boolean>) {
            if (action.payload) {
                state.fetchLoading = action.payload;
                state.activeLoaders += 1;
            } else if (state.activeLoaders === 1) {
                state.fetchLoading = action.payload;
                state.activeLoaders = 0;
            } else {
                state.activeLoaders -= 1;
            }
        },
    },
});

export const { setSubTitle: setSubTitleInStore, setLoading, setFetchLoading } = AppSlice.actions;
export const appReducer = AppSlice.reducer;
