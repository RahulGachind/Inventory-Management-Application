/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { setFetchLoading } from '../../redux/slices/appSlice';
import { CustomResponseSchema, GetApiResponseSchema } from '../../utils/types/apiTypes';
import { AppFilter } from '../../utils/types/apiTypes';
import { useAppDispatch } from '../appHooks';

// HOOK TO HANDLE APIS IN AN USE-EFFECT HOOKS.
// USED FOR INFINITE SCROLLING PURPOSES AS IT RETURNS A BOOLEAN WHICH INDICATES IF THE API HAS MORE DATA THAN ALREADY PROVIDED.
function useInfiniteApi<T>(
    apiService: (params: Partial<T> & AppFilter, signal?: AbortSignal) => Promise<CustomResponseSchema<GetApiResponseSchema<T>>>,
    params: Partial<T> & AppFilter,
) {
    const abortControllerRef = useRef<AbortController | null>(null);
    const dispatch = useAppDispatch();

    /* STATES */
    const [data, setData] = useState<T[]>([]);
    // const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>();
    const [hasMore, setHasMore] = useState(false); // to indicate if the api has more to offer

    /* UTILITY FUNCTIONS */

    const fetchData = useCallback(async () => {
        // setIsLoading(true);
        setError(null);

        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        try {
            const response = await apiService(params, signal);
            const responseData = response.data?.items || [];

            // reset the data state if it is the first page, else append the data to the state.
            if (params.page === 1) {
                setData(responseData);
            } else {
                setData((prevData) => [...prevData, ...responseData]);
            }

            // if the received data count is less than requested count, then the API has nothing more to offer.
            setHasMore(!(responseData.length < (params.count || 0)));
        } catch (error: any) {
            if (axios.isCancel(error)) return;

            setError(error.message);
        } finally {
            dispatch(setFetchLoading(false));
            // setIsLoading(false);
        }
        
        // eslint-disable-next-line
    }, [apiService, params]);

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

    return { data, hasMore, error };
}

export default useInfiniteApi;
