import { isAxiosError } from 'axios';
import { deleteRequest, getRequest, postRequest, putRequest } from '../api/baseRequests';
import { SupplierEndPoints } from '../api/endPoints';
import { setErrorAlert, setSuccessAlert } from '../redux/slices/alertSlice';
import { setFetchLoading, setLoading } from '../redux/slices/appSlice';
import { store } from '../redux/store';
import { ClientResponsibleErrorCodes } from '../utils/constants/appConstants';
import { CustomResponseSchema, GetApiResponseSchema, IndividualEntityRequestType } from '../utils/types/apiTypes';
import { AppFilter } from '../utils/types/apiTypes';
import { Supplier, UpsertSupplier } from '../utils/types/entityTypes/supplierTypes';

type GetBillResponseSchema = CustomResponseSchema<GetApiResponseSchema<Supplier>>;

export const getMultipleSuppliers = async (params: AppFilter, signal?: AbortSignal): Promise<GetBillResponseSchema> => {
    store.dispatch(setFetchLoading(true));
    const result: GetBillResponseSchema = { message: '', isSuccess: true, data: { items: [], totalCount: 0 }, errors: {} };

    try {
        const response = await getRequest<Supplier>(SupplierEndPoints.GET, params, signal);
        if (response.status === 200) {
            result.message = response.data.message;
            result.data = response.data.data as GetApiResponseSchema<Supplier>;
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

export const addSupplier = async (supplier: UpsertSupplier, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: CustomResponseSchema<Supplier> = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await postRequest(SupplierEndPoints.ADD, supplier, signal);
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

export const updateSupplier = async (supplier: UpsertSupplier, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: CustomResponseSchema<Supplier> = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await putRequest(SupplierEndPoints.UPDATE, supplier, signal);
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

export const deleteSupplier = async (params: IndividualEntityRequestType, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: CustomResponseSchema<Supplier> = { message: '', isSuccess: true };

    try {
        const response = await deleteRequest(SupplierEndPoints.DELETE, params, signal);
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
