import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SliceIdentifier } from '.';
import { PartialUser } from '../../utils/types/entityTypes/userTypes';

interface UserState {
    userDetails: PartialUser;
}

const initialState: UserState = {
    userDetails: {},
};

const UserSlice = createSlice({
    name: SliceIdentifier.USER,
    initialState,
    reducers: {
        setUserDetails(state, action: PayloadAction<PartialUser>) {
            state.userDetails = action.payload;
        },
    },
});

export const { setUserDetails } = UserSlice.actions;
export const userReducer = UserSlice.reducer;
