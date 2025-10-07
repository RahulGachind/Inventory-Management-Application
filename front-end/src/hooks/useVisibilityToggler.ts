import { Dispatch, RefObject, SetStateAction, useEffect, useState } from 'react';

// HOOK TO HIDE THE COMPONENT IDENTIFIED BY THE 'REF' WHEN CLICKED OUTSIDE THE COMPONENT.
export function useVisibilityToggler(elementRef: RefObject<HTMLElement>): [boolean, Dispatch<SetStateAction<boolean>>] {
    const [isElementVisible, setElementVisibility] = useState<boolean>(false);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            // if the ref don't have the element as the clicked target, then hide the element
            if (elementRef.current && !elementRef.current.contains(event.target as Node)) {
                setElementVisibility(false);
            }
        };

        // trigger the event only if the component is visible.
        if (isElementVisible) {
            document.addEventListener('mousedown', handleClickOutside);
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [elementRef, isElementVisible]);

    return [isElementVisible, setElementVisibility];
}
