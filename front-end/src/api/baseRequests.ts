import { AxiosResponse } from 'axios';
import { IndividualEntityRequestType, ResponseSchema } from '../utils/types/apiTypes';
import { AppFilter } from '../utils/types/apiTypes';
import BaseApi from './config';

/* BASE REQUESTS */

// Get request
export function getRequest<T>(
    url: string,
    params: Partial<T> & AppFilter,
    signal?: AbortSignal,
): Promise<AxiosResponse<ResponseSchema>> {
    const isIDinParams = 'refId' in params;

    // add the ref ID as param query if it is present.
    if (isIDinParams) {
        const urlWithParam = url + params.refId;

        return BaseApi.get(urlWithParam, {
            signal,
        });
    } else {
        return BaseApi.get(url, {
            signal,
            params,
        });
    }
}

export function deleteRequest(
    url: string,
    params: IndividualEntityRequestType,
    signal?: AbortSignal,
): Promise<AxiosResponse<ResponseSchema>> {
    return BaseApi.delete(url + params.refId, { signal });
}

// post request.
export function postRequest(url: string, body: unknown, signal?: AbortSignal): Promise<AxiosResponse<ResponseSchema>> {
    return BaseApi.post(url, body, {
        signal,
    });
}

// post request with files.
export function multipartPostRequest(
    url: string,
    body: unknown,
    signal?: AbortSignal,
): Promise<AxiosResponse<ResponseSchema>> {
    return BaseApi.post(url, body, {
        signal,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
}

// put request.
export function putRequest(url: string, body: unknown, signal?: AbortSignal): Promise<AxiosResponse<ResponseSchema>> {
    return BaseApi.put(url, body, {
        signal,
    });
}

// put request with files.
export function multipartPutRequest(
    url: string,
    body: unknown,
    signal?: AbortSignal,
): Promise<AxiosResponse<ResponseSchema>> {
    return BaseApi.put(url, body, {
        signal,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
}
