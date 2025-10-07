import { isAxiosError } from 'axios';
import { getRequest, postRequest } from '../api/baseRequests';
import { FormulaEndPoints } from '../api/endPoints';
import { setFetchLoading, setLoading } from '../redux/slices/appSlice';
import { store } from '../redux/store';
import { ClientResponsibleErrorCodes } from '../utils/constants/appConstants';
import { CustomResponseSchema, GetApiResponseSchema } from '../utils/types/apiTypes';
import { AppFilter } from '../utils/types/apiTypes';
import { UpsertFormula, Formula } from '../utils/types/entityTypes/formulaType';
import { setSuccessAlert } from '../redux/slices/alertSlice';

type GetBillResponseSchema = CustomResponseSchema<GetApiResponseSchema<Formula>>;

export const getFormulae = async (params: AppFilter, signal?: AbortSignal): Promise<GetBillResponseSchema> => {
    store.dispatch(setFetchLoading(true));
    const result: GetBillResponseSchema = { message: '', isSuccess: true, data: { items: [], totalCount: 0 }, errors: {} };

    try {
        const response = await getRequest<Formula>(FormulaEndPoints.GET, params, signal);
        if (response.status === 200) {
            result.message = response.data.message;
            result.data = response.data.data as GetApiResponseSchema<Formula>;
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

export const createFormula = async (data: UpsertFormula, signal?: AbortSignal) => {
    store.dispatch(setLoading(true));
    const result: CustomResponseSchema<UpsertFormula> = { message: '', isSuccess: true, errors: {} };

    try {
        const response = await postRequest(FormulaEndPoints.CREATE, data, signal);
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