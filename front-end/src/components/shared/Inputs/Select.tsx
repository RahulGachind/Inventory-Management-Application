import { ChangeEventHandler, forwardRef, memo } from 'react';

type SelectProps = {
    id: string;
    name?: string;
    placeholder?: string;
    isRequired?: boolean;
    isDisabled?: boolean;
    label?: string;
    value: string | number;
    additionalCss?: string;
    options: string[] | number[] | object[];
    optionLabelParameter?: string;
    optionValueParameter?: string;
    handleOnChange: ChangeEventHandler<HTMLSelectElement>;
    errorMessage?: string;
    padding?: string;
};

// CUSTOM STYLED - APP SELECT ELEMENT.
const Select = memo(
    forwardRef<HTMLSelectElement, SelectProps>(
        (
            {
                id,
                name = '',
                placeholder = '',
                isRequired = false,
                isDisabled = false,
                additionalCss,
                label,
                errorMessage = '',
                options,
                value = '',
                optionLabelParameter,
                optionValueParameter,
                handleOnChange,
                padding = '2.5',
            },
            ref,
        ) => {
            const divClassName = `w-full ${additionalCss || 'mb-5'}`;
            const disabledCss = `${isDisabled ? 'cursor-not-allowed text-gray-400 border-1 border-opacity-35' : ''}`;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const getOptionValue = (option: any) => {
                return typeof option === 'object' ? option[optionValueParameter || 'refId'] : option;
            };

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const getOptionLabel = (option: any) => {
                return typeof option === 'object' ? option[optionLabelParameter || 'title'] : option;
            };

            return (
                <div className={divClassName}>
                    {label && (
                        <>
                            <label htmlFor={id} className={`app-form-label ${disabledCss}`}>
                                {label || placeholder}
                            </label>
                            {isRequired && !isDisabled && <span className="app-required">*</span>}
                        </>
                    )}

                    <select
                        id={id}
                        name={name}
                        className={`bg-gray-50 border-2 border-app-primary focus:outline-none text-gray-900 text-sm rounded-lg focus:ring-app-primary focus:border-app-primary block w-full p-${padding} dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-app-primary dark:focus:border-app-primary ${disabledCss}`}
                        value={value}
                        onChange={handleOnChange}
                        disabled={isDisabled}
                        required={isRequired}
                        ref={ref}
                    >
                        <option value="" disabled>
                            {placeholder ? placeholder : 'Select any option'}
                        </option>

                        {options.map((option, index) => (
                            <option key={index} value={getOptionValue(option)}>
                                {getOptionLabel(option)}
                            </option>
                        ))}
                    </select>

                    {errorMessage && <span className="app-error-message">{errorMessage}</span>}
                </div>
            );
        },
    ),
);

export default Select;
