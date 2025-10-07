import { Search } from 'lucide-react';
import { ChangeEvent, KeyboardEvent, memo, useEffect, useRef, useState } from 'react';
import useDebounce from '../../hooks/useDebounce';
import { AppFilter } from '../../utils/types/apiTypes';

interface SearchBoxProps {
    id: string;
    placeholder: string;
    handleSearch: (filter: AppFilter) => void;
    isDisabled?: boolean;
}

const SearchBox = memo(({ id, placeholder, handleSearch, isDisabled = false }: SearchBoxProps) => {
    const searchBoxRef = useRef<HTMLInputElement>(null);

    const [value, setValue] = useState('');

    // value which is set after 300ms.
    // Used to prevent sending unnecessary search results very often.
    const debouncedValue = useDebounce(value, 300);

    // change search value.
    function handleValueChange(event: ChangeEvent<HTMLInputElement>) {
        const { value } = event.target;
        // if (!value) handleSearch({ pattern: '' });
        setValue(value);
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Enter') {
            searchBoxRef.current?.blur();
            handleSearch({ pattern: value });
        }
    }

    /* USE EFFECT HOOKS */

    // send search value automatically if the character length is greater than three.
    useEffect(() => {
        if (debouncedValue.length >= 3) handleSearch({ pattern: debouncedValue });
    }, [debouncedValue, handleSearch]);

    return (
        <div className="relative w-full">
            <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                <Search size={15} />
            </div>
            <input
                type="text"
                ref={searchBoxRef}
                id={id}
                className="bg-app-highlight-light border border-app-highlight text-app-primary text-sm rounded-lg focus:outline-1 focus:outline-app-highlight block w-full ps-10 p-1"
                placeholder={placeholder}
                title={placeholder}
                value={value}
                onChange={handleValueChange}
                onKeyDown={handleKeyDown}
                disabled={isDisabled}
            />
        </div>
    );
});

export default SearchBox;
