import { isAxiosError } from "axios";
import { getRequest, postRequest, putRequest } from "../api/baseRequests";
import { setFetchLoading, setLoading } from "../redux/slices/appSlice";
import { store } from "../redux/store";
import { ClientResponsibleErrorCodes } from "../utils/constants/appConstants";
import { CustomResponseSchema, GetApiResponseSchema } from "../utils/types/apiTypes";
import { AppFilter } from "../utils/types/apiTypes";
import { MetricUnit, UpsertMetricUnit } from "../utils/types/entityTypes/metricUnitTypes";
import { MetricUnitEndPoints } from "../api/endPoints";
import { setSuccessAlert } from "../redux/slices/alertSlice";

type GetBillResponseSchema = CustomResponseSchema<GetApiResponseSchema<MetricUnit>>;

export const getMultipleMetricUnits = async (params: AppFilter={}, signal?: AbortSignal): Promise<GetBillResponseSchema> => {
    store.dispatch(setFetchLoading(true));
    const result: GetBillResponseSchema = { message: '', isSuccess: true, data: { items: [], totalCount: 0 }, errors: {} };

    try {
        const response = await getRequest<MetricUnit>(MetricUnitEndPoints.GET, params, signal);
        if (response.status === 200) {
            result.message = response.data.message;
            result.data = response.data.data as GetApiResponseSchema<MetricUnit>;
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

export const addMetricUnit = async (metricUnit: UpsertMetricUnit, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: CustomResponseSchema<MetricUnit> = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await postRequest(MetricUnitEndPoints.ADD, metricUnit, signal);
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

export const updateMetricUnit = async (metricUnit: UpsertMetricUnit, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: CustomResponseSchema<MetricUnit> = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await putRequest(MetricUnitEndPoints.UPDATE, metricUnit, signal);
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