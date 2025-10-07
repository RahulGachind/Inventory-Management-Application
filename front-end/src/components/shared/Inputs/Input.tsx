import { ChangeEventHandler, InputHTMLAttributes, forwardRef, memo } from 'react';

interface InputProps {
    type: string;
    id: string;
    name: string;
    placeholder?: string;
    isRequired?: boolean;
    isDisabled?: boolean;
    value: string | number;
    label?: string;
    additionalCss?: string;
    handleOnChange?: ChangeEventHandler<HTMLInputElement>;
    errorMessage?: string;
    attributes?: InputHTMLAttributes<HTMLInputElement>;
}

// CUSTOM STYLED - APP INPUT ELEMENTS BASED ON TYPE.
const Input = memo(
    forwardRef<HTMLInputElement, InputProps>(
        (
            {
                type,
                id,
                name = '',
                placeholder = '',
                isRequired = false,
                isDisabled = false,
                label,
                value = '',
                additionalCss,
                handleOnChange,
                errorMessage = '',
                attributes,
            },
            ref,
        ) => {
            const divClassName = `w-full ${additionalCss || 'mb-4'}`;
            const disabledCss = `${
                isDisabled ? 'cursor-default text-app-highlight border-1 border-app-highlight border-opacity-35' : ''
            }`;

            return (
                <div className={divClassName}>
                    <div className="relative">
                        <input
                            id={id}
                            type={type}
                            name={name}
                            className={`block p-1.5 w-full text-sm bg-transparent rounded-lg border border-app-primary appearance-none focus:outline-none focus:ring-0 focus:border-app-primary peer ${disabledCss}`}
                            placeholder=""
                            title={placeholder}
                            required={isRequired}
                            disabled={isDisabled}
                            value={value}
                            onChange={handleOnChange}
                            {...attributes}
                            ref={ref}
                        />

                        {label && (
                            <label
                                htmlFor={id}
                                className={`
                                absolute text-sm font-medium text-app-primary dark:text-gray-400 duration-300 transform -translate-y-5 scale-75 top-2 z-10 origin-[0] bg-white px-2 peer-focus:px-2 peer-focus:text-app-primary peer-focus:dark:text-app-primary 
                                peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto start-1 ${disabledCss}
                                `}
                            >
                                {label || placeholder}
                                {isRequired && !isDisabled && <span className="app-required">*</span>}
                            </label>
                        )}
                    </div>

                    {errorMessage && <span className="app-error-message ml-1">{errorMessage}</span>}
                </div>
            );
        },
    ),
);

export default Input;
