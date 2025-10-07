import { setErrorAlert } from "../redux/slices/alertSlice";
import { store } from "../redux/store";

export function showUnexpectedErrorMessage(){
    store.dispatch(setErrorAlert('Sorry. Something is wrong with us. Hold tight while we fix it!'));
}

export function showNotFoundErrorMessage() {
    store.dispatch(setErrorAlert('404! Intended resource is not found. Please try again later.'));
}