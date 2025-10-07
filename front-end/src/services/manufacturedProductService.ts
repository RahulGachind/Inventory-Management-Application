import { isAxiosError } from 'axios';
import { getRequest, postRequest } from '../api/baseRequests';
import { ManufacturedProductEndPoints } from '../api/endPoints';
import { setSuccessAlert } from '../redux/slices/alertSlice';
import { setFetchLoading, setLoading } from '../redux/slices/appSlice';
import { store } from '../redux/store';
import { ClientResponsibleErrorCodes } from '../utils/constants/appConstants';
import { AppFilter, CustomResponseSchema, GetApiResponseSchema, IndividualEntityRequestType } from '../utils/types/apiTypes';
import { ManufacturedProduct, UpsertManuProduct } from '../utils/types/entityTypes/manufacturedProdType';

type GetBillResponseSchema = CustomResponseSchema<GetApiResponseSchema<ManufacturedProduct>>;
type ManuProductResponseSchema = CustomResponseSchema<ManufacturedProduct>;

export const addManufacturedProduct = async (manufacturedProduct: UpsertManuProduct, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: ManuProductResponseSchema = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await postRequest(ManufacturedProductEndPoints.ADD, manufacturedProduct, signal);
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

export const getMultipleManufacturedProducts = async (
    params: AppFilter,
    signal?: AbortSignal,
): Promise<GetBillResponseSchema> => {
    store.dispatch(setFetchLoading(true));
    const result: GetBillResponseSchema = { message: '', isSuccess: true, data: { items: [], totalCount: 0 }, errors: {} };

    try {
        const response = await getRequest<ManufacturedProduct>(ManufacturedProductEndPoints.GET, params, signal);
        if (response.status === 200) {
            result.message = response.data.message;
            result.data = response.data.data as GetApiResponseSchema<ManufacturedProduct>;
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

export const getIndividualManuProduct = async (
    params: AppFilter & IndividualEntityRequestType,
    signal?: AbortSignal,
): Promise<ManuProductResponseSchema> => {
    // store.dispatch(setFetchLoading(true));
    const result: ManuProductResponseSchema = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await getRequest<IndividualEntityRequestType>(ManufacturedProductEndPoints.GET, params, signal);
        if (response.status === 200) {
            result.message = response.data.message;
            result.data = response.data.data as ManufacturedProduct;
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
        // store.dispatch(setFetchLoading(false));
    }

    return result;
};
