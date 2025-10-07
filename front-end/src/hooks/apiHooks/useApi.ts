/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { setFetchLoading } from '../../redux/slices/appSlice';
import { CustomResponseSchema, GetApiResponseSchema } from '../../utils/types/apiTypes';
import { AppFilter } from '../../utils/types/apiTypes';
import { useAppDispatch } from '../appHooks';

// HOOK TO HANDLE APIS IN AN USE-EFFECT HOOKS.
function useApi<T>(
    apiService: (
        params: Partial<T> & AppFilter,
        signal?: AbortSignal,
    ) => Promise<CustomResponseSchema<GetApiResponseSchema<T>>>,
    params: Partial<T> & AppFilter,
) {
    const abortControllerRef = useRef<AbortController | null>(null);
    const dispatch = useAppDispatch();

    /* STATES */

    const [data, setData] = useState<CustomResponseSchema<GetApiResponseSchema<T>>>({});
    // const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>();

    /* UTILITY FUNCTIONS */

    const fetchData = useCallback(async () => {
        setError(null);

        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        try {
            const response = await apiService(params, signal);
            setData(response);
        } catch (error: any) {
            if (axios.isCancel(error)) {
                return;
            }
            setError(error.message);
        } finally {
            dispatch(setFetchLoading(false));
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params]);

    /* USE-EFFECT HOOKS */

    useEffect(() => {
        fetchData();

        // abort the api on unmount.
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [fetchData]);

    return { data, error };
}

export default useApi;
