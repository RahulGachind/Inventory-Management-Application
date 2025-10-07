import { useEffect, useState } from 'react';

/**
 * a custom hook which is very similar to useState hook but the value is set after a delayed period of time.
 * This is very useful if each letter in the search has to make an api call unnecessarily.
 */
export default function useDebounce<T>(value: T, delay: number) {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        // make sure that the value is not set if the timeout hasn't not yet completed.
        return () => {
            clearTimeout(timeoutId);
        };

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    return debouncedValue;
}
