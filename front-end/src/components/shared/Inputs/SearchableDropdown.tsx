import { ChangeEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Input } from '.';
import { useVisibilityToggler } from '../../../hooks/useVisibilityToggler';
import { filterArray, findItemInArray } from '../../../utils/filterUtil';
import { ChevronDown } from 'lucide-react';

interface SearchableDropdownProps<T = string | number> {
    id: string;
    name: string;
    label?: string;
    placeholder?: string;
    isRequired?: boolean;
    isDisabled?: boolean;
    value: string;
    data: T[];
    originalData?: T[];
    keyProperty?: T extends object ? keyof T : never;
    displayProperty?: T extends object ? keyof T : never;
    handleValueChange: (item: T) => void;
    errorMessage?: string;
    additionalCss?: string;
    isTable?: boolean;
}

const SearchableDropdown = <T,>({
    id,
    name,
    isRequired = false,
    isDisabled = false,
    label,
    placeholder,
    additionalCss,
    value,
    data,
    originalData,
    keyProperty,
    displayProperty,
    handleValueChange,
    errorMessage,
    isTable = false,
}: SearchableDropdownProps<T>) => {
    /* constants */
    const dropdownRef = useRef(null);
    const selectedItem = useRef<T | null>(null);
    const divClassName = `relative w-full h-full flex flex-col gap-1 ${additionalCss || 'mb-4'}`;

    /* states */

    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [searchValue, setSearchValue] = useState('');
    const [show, setShow] = useVisibilityToggler(dropdownRef);
    const [filteredData, setFilteredData] = useState<T[]>([]);

    /* event handlers */

    function handleSearchValueChange(event: ChangeEvent<HTMLInputElement>) {
        // update search value
        const { value } = event.target;
        setSearchValue(value);

        // filter array based on the search value
        setFilteredData(filterArray<T>(data, value, displayProperty));
    }

    function handleItemOnClick(item: T) {
        // hide the dropdown
        setShow(false);

        // send the selected value to the parent
        handleValueChange(item);

        // update the search value based on the selected value
        const displayValue = String(displayProperty ? item[displayProperty] : item);
        setSearchValue(displayValue);
    }

    // helps to navigate through the dropdown list
    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (selectedIndex === null && event.key === 'ArrowDown') {
            setSelectedIndex(0); // Start selection
            return;
        }

        if (event.key === 'ArrowDown') {
            setSelectedIndex((prev) => (prev !== null && prev < data.length - 1 ? prev + 1 : prev));
        } else if (event.key === 'ArrowUp') {
            setSelectedIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
        } else if (event.key === 'Enter' && selectedIndex !== null) {
            handleItemOnClick(selectedItem.current!);
        }
    }

    // updates the data in the local state.
    // it is even run when the value is rendered for the first time to reset the previously filtered search results.
    useEffect(() => {
        setFilteredData([...data]);
    }, [value, data]);

    // as the key property and display property of the object might be different,
    // set display value of the selected item in the input box
    useEffect(() => {
        let displayValue = value;
        if (keyProperty && displayProperty) {
            // find the item in the original array of items when possible.
            // as the original items might contain the entire non-selected list.
            const item = findItemInArray<T>(originalData ? originalData : data, keyProperty, value as T[keyof T]);
            item && (displayValue = String(item[displayProperty!]));
        }

        setSearchValue(displayValue);
    }, [data, displayProperty, keyProperty, originalData, value]);

    return (
        <div className={divClassName} ref={dropdownRef}>
            <div className="h-full" onClick={() => setShow(true)}>
                {isTable ? (
                    <input
                        className="w-full h-full text-sm focus:outline-none"
                        type="text"
                        name={name}
                        id={id}
                        placeholder={placeholder}
                        value={searchValue}
                        onChange={handleSearchValueChange}
                        required={isRequired}
                        disabled={isDisabled || !data.length}
                        onKeyDown={handleKeyDown}
                    />
                ) : (
                    <Input
                        id={id}
                        name={name}
                        type="text"
                        label={label}
                        placeholder={placeholder}
                        value={searchValue}
                        handleOnChange={handleSearchValueChange}
                        isRequired={isRequired}
                        isDisabled={isDisabled || !data.length}
                        additionalCss="mb-0"
                        attributes={{ onKeyDown: handleKeyDown }}
                    />
                )}
            </div>

            <button className="absolute right-2" style={{ top: '0.6rem' }} onClick={() => setShow((cur) => !cur)}>
                <ChevronDown size={15} />
            </button>

            {errorMessage && <span className="app-error-message ml-1">{errorMessage}</span>}

            {show && (
                <ul
                    tabIndex={0}
                    className="absolute w-full top-11 bg-white border border-app-primary rounded-lg overflow-auto"
                    style={{ zIndex: 100, maxHeight: '24vh' }}
                >
                    {filteredData.length > 0 ? (
                        filteredData.map((datum, index) => {
                            const displayValue = String(displayProperty ? datum[displayProperty] : datum);
                            const isLastItem = index === data.length - 1;
                            const isSelectedItem = selectedIndex === index;
                            isSelectedItem && (selectedItem.current = datum);

                            return (
                                <li
                                    key={`${id}_${index}`}
                                    className={`p-2 text-sm text-center hover:bg-app-highlight ${
                                        isLastItem ? '' : 'border-b border-app-highlight'
                                    } ${selectedIndex === index ? 'bg-app-highlight' : ''}`}
                                    onClick={() => handleItemOnClick(datum)}
                                >
                                    {displayValue}
                                </li>
                            );
                        })
                    ) : (
                        <li className="p-2 text-sm text-center"> - </li>
                    )}
                </ul>
            )}
        </div>
    );
};

export default SearchableDropdown;
