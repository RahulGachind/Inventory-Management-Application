import { isAxiosError } from 'axios';
import { deleteRequest, getRequest, postRequest, putRequest } from '../api/baseRequests';
import { StockEndPoints } from '../api/endPoints';
import { setErrorAlert, setSuccessAlert } from '../redux/slices/alertSlice';
import { setFetchLoading, setLoading } from '../redux/slices/appSlice';
import { store } from '../redux/store';
import { ClientResponsibleErrorCodes } from '../utils/constants/appConstants';
import { CustomResponseSchema, GetApiResponseSchema, IndividualEntityRequestType } from '../utils/types/apiTypes';
import { AppFilter } from '../utils/types/apiTypes';
import { GetStockType, Stock, UpsertStock } from '../utils/types/entityTypes/stockTypes';

type GetBillResponseSchema = CustomResponseSchema<GetApiResponseSchema<Stock>>;

export const getMultipleStocks = async (
    params: AppFilter & GetStockType,
    signal?: AbortSignal,
): Promise<GetBillResponseSchema> => {
    store.dispatch(setFetchLoading(true));
    const result: GetBillResponseSchema = { message: '', isSuccess: true, data: { items: [], totalCount: 0 }, errors: {} };

    try {
        const response = await getRequest<GetStockType>(StockEndPoints.GET, params, signal);
        if (response.status === 200) {
            result.message = response.data.message;
            result.data = response.data.data as GetApiResponseSchema<Stock>;
        }
    } catch (error) {
        result.isSuccess = false;
        if (isAxiosError(error)) {
            const errorCode = error.response?.status;
            result.message = error.response?.data.message || '';
            if (errorCode && ClientResponsibleErrorCodes.includes(errorCode)) {
                result.errors = error.response?.data.errors || {};
            }
        }
    } finally {
        store.dispatch(setFetchLoading(false));
    }

    return result;
};

export const addStock = async (supplier: UpsertStock, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: CustomResponseSchema<Stock> = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await postRequest(StockEndPoints.ADD, supplier, signal);
        if (response.status === 200) {
            const { message } = response.data;
            result.message = message;
            store.dispatch(setSuccessAlert(message));
        }
    } catch (error) {
        result.isSuccess = false;
        if (isAxiosError(error)) {
            const errorCode = error.response?.status;
            result.message = error.response?.data.message || '';
            if (errorCode && ClientResponsibleErrorCodes.includes(errorCode)) {
                result.errors = error.response?.data.errors || {};
            }
        }
    } finally {
        store.dispatch(setLoading(false));
    }

    return result;
};

export const updateStock = async (supplier: UpsertStock, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: CustomResponseSchema<Stock> = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await putRequest(StockEndPoints.UPDATE, supplier, signal);
        if (response.status === 200) {
            const { message } = response.data;
            result.message = message;
            store.dispatch(setSuccessAlert(message));
        }
    } catch (error) {
        result.isSuccess = false;
        if (isAxiosError(error)) {
            const errorCode = error.response?.status;
            result.message = error.response?.data.message || '';
            if (errorCode && ClientResponsibleErrorCodes.includes(errorCode)) {
                result.errors = error.response?.data.errors || {};
            }
        }
    } finally {
        store.dispatch(setLoading(false));
    }

    return result;
};

export const deleteStock = async (params: IndividualEntityRequestType, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: CustomResponseSchema<Stock> = { message: '', isSuccess: true };

    try {
        const response = await deleteRequest(StockEndPoints.DELETE, params, signal);
        if (response.status === 200) {
            const { message } = response.data;

            result.message = message;
            store.dispatch(setSuccessAlert(message));
        }
    } catch (error) {
        result.isSuccess = false;
        if (isAxiosError(error)) {
            const errorMessage = error.response?.data.message ?? '';
            result.message = errorMessage;
            store.dispatch(setErrorAlert(errorMessage));
        }
    } finally {
        store.dispatch(setLoading(false));
    }

    return result;
};
