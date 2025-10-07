import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MetricUnit } from '../../utils/types/entityTypes/metricUnitTypes';
import { SliceIdentifier } from '.';

interface MetricUnitState {
    metricUnitList: MetricUnit[];
}

const initialState: MetricUnitState = {
    metricUnitList: [],
};

const MetricUnitSlice = createSlice({
    name: SliceIdentifier.METRIC_UNIT,
    initialState,
    reducers: {
        setMetricUnitListReducer(state, action: PayloadAction<MetricUnit[]>) {
            state.metricUnitList = action.payload;
        },
    },
});

export const { setMetricUnitListReducer } = MetricUnitSlice.actions;
export const metricUnitReducer = MetricUnitSlice.reducer;
