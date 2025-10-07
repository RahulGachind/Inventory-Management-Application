import axios, { AxiosError, AxiosResponse } from 'axios';
import { setErrorAlert } from '../redux/slices/alertSlice';
import { store } from '../redux/store';
import { ClientResponsibleErrorCodes } from '../utils/constants/appConstants';
import { ResponseSchema } from '../utils/types/apiTypes';
import { AuthEndPoints } from './endPoints';

// Base API axios request instance
const BaseApi = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor configuration.
// Add token to the request by intercepting.
BaseApi.interceptors.request.use(
    (config) => {
        // don't add token to endpoints specified in this array.
        const isExcluded = Object.values(AuthEndPoints).some((endPoint) => config.url?.includes(endPoint));
        if (!isExcluded) {
            // get token from the local storage.
            const token = localStorage.getItem('userDetails') || '';
            if (token) config.headers['authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

BaseApi.interceptors.response.use(
    (response: AxiosResponse<ResponseSchema>) => response,
    (error: AxiosError<ResponseSchema>) => {
        const statusCode = error.response?.status || 500;

        // handle 404 error
        if (statusCode === 404) {
            store.dispatch(setErrorAlert('404! Intended resource is not found. Please try again later.'));
        }

        // handle server errors.
        else if (error.code === 'ERR_NETWORK' || !ClientResponsibleErrorCodes.includes(statusCode)) {
            store.dispatch(setErrorAlert('Sorry. Something is wrong with us. Hold tight while we fix it!'));
        }

        // handle authentication error.
        else if (error.response?.status === 401) {
            window.location.href = '/login';
            return;
        }

        return Promise.reject(error);
    },
);

export default BaseApi;
