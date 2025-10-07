import { isAxiosError } from 'axios';
import { getRequest, postRequest, putRequest } from '../api/baseRequests';
import { ProductDefEndPoints } from '../api/endPoints';
import { setSuccessAlert } from '../redux/slices/alertSlice';
import { setFetchLoading, setLoading } from '../redux/slices/appSlice';
import { store } from '../redux/store';
import { ClientResponsibleErrorCodes } from '../utils/constants/appConstants';
import { AppFilter, CustomResponseSchema, GetApiResponseSchema, IndividualEntityRequestType } from '../utils/types/apiTypes';
import {
    ProductDefinition,
    ProductDefinitionFilter,
    UpsertProductDefinition
} from '../utils/types/entityTypes/productDefType';

type GetBillResponseSchema = CustomResponseSchema<GetApiResponseSchema<ProductDefinition>>;
type ProductDefResponseSchema = CustomResponseSchema<ProductDefinition>;

export const getMultipleProductDefinitions = async (
    params: AppFilter & ProductDefinitionFilter,
    signal?: AbortSignal,
): Promise<GetBillResponseSchema> => {
    store.dispatch(setFetchLoading(true));
    const result: GetBillResponseSchema = { message: '', isSuccess: true, data: { items: [], totalCount: 0 }, errors: {} };

    try {
        const response = await getRequest<ProductDefinitionFilter>(ProductDefEndPoints.GET, params, signal);
        if (response.status === 200) {
            result.message = response.data.message;
            result.data = response.data.data as GetApiResponseSchema<ProductDefinition>;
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

export const getIndividualProductDefinition = async (
    params: AppFilter & IndividualEntityRequestType,
    signal?: AbortSignal,
): Promise<ProductDefResponseSchema> => {
    store.dispatch(setFetchLoading(true));
    const result: ProductDefResponseSchema = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await getRequest<IndividualEntityRequestType>(ProductDefEndPoints.GET, params, signal);
        if (response.status === 200) {
            result.message = response.data.message;
            result.data = response.data.data as ProductDefinition;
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

export const addProductDefinition = async (productDefinition: UpsertProductDefinition, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: ProductDefResponseSchema = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await postRequest(ProductDefEndPoints.ADD, productDefinition, signal);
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

export const updateProductDefinition = async (
    productDefinition: UpsertProductDefinition & IndividualEntityRequestType,
    signal?: AbortSignal,
) => {
    store.dispatch(setLoading(true));
    const result: ProductDefResponseSchema = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await putRequest(ProductDefEndPoints.UPDATE, productDefinition, signal);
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
