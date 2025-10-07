/* eslint-disable @typescript-eslint/no-explicit-any */
export function isObjectNull(obj: object) {
    return Object.keys(obj).length ? false : true;
}

export function pickKeys(obj: Record<string, any>, keys: string[]) {
    return keys.reduce((modObject: Record<string, any>, key) => {
        if (obj && Object.prototype.hasOwnProperty.call(obj, key)) {
            modObject[key] = obj[key];
        }

        return modObject;
    }, {});
}

export function neglectKeys<T extends Record<string, any>>(obj: T, keys: (keyof T)[]): Partial<T> {
    return Object.keys(obj).reduce((modObject, key) => {
        if (!keys.includes(key as keyof T)) {
            modObject[key as keyof T] = obj[key as keyof T];
        }
        return modObject;
    }, {} as Partial<T>);
}

/**
 * constructs a new object by considering only the changed values.
 * This method is useful for update APIs to avoid adding non-updated values in the request
 *
 * @param initialDetails
 * @param updatedDetails
 * @param keysToBeNeglected these keys are neglected during comparison
 * @returns
 */
export function compareAndConstructChanges<T extends Record<string, unknown>>(
    initialDetails: T,
    updatedDetails: T,
    ...keysToBeNeglected: (keyof T)[]
): Partial<T> {
    const changes: Partial<T> = {};
    Object.keys(updatedDetails).forEach((key: keyof T) => {
        const updatedValue = updatedDetails[key];
        const initialValue = initialDetails[key];

        if (!keysToBeNeglected.includes(key)) {
            // check based on the type
            if (
                (typeof updatedValue === 'string' ||
                    typeof updatedValue === 'number' ||
                    typeof updatedValue === 'boolean' ||
                    typeof updatedValue === 'bigint') &&
                updatedValue !== initialValue
            ) {
                changes[key] = updatedValue;
            } else if (typeof updatedValue === 'object' && JSON.stringify(updatedValue) !== JSON.stringify(initialValue)) {
                changes[key] = updatedValue;
            } else if (
                Array.isArray(updatedValue) &&
                Array.isArray(initialValue) &&
                updatedValue.length !== initialValue.length
            ) {
                changes[key] = updatedValue;
            }
        }
    });

    return changes;
}
