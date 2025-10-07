import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SliceIdentifier } from '.';
import { AlertType } from '../../components/Alert';

interface AlertState {
    alertData: AlertType[];
}

const initialState: AlertState = {
    alertData: [],
};

const AlertSlice = createSlice({
    name: SliceIdentifier.ALERT,
    initialState,
    reducers: {
        setSuccessAlert(state, action: PayloadAction<string>) {
            state.alertData.push({ message: action.payload, type: 'Success' });
        },
        setWarningAlert(state, action: PayloadAction<string>) {
            state.alertData.push({ message: action.payload, type: 'Warning' });
        },
        setErrorAlert(state, action: PayloadAction<string>) {
            state.alertData.push({ message: action.payload, type: 'Error' });
        },
        removeAlert(state, action: PayloadAction<string>) {
            // remove the first occurrence of the payload's message as the alert can store duplicate messages.
            // to prevent removal of all duplicates
            const firstOccurrence = state.alertData.findIndex((alert) => alert.message === action.payload);
            firstOccurrence !== -1 && state.alertData.splice(firstOccurrence, 1);
        },
    },
});

export const { setSuccessAlert, setWarningAlert, setErrorAlert, removeAlert } = AlertSlice.actions;
export const alertReducer = AlertSlice.reducer;
