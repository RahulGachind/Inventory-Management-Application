import { ChangeEventHandler, InputHTMLAttributes, forwardRef, memo } from 'react';

interface InputProps {
    id: string;
    name: string;
    isDisabled?: boolean;
    additionalCss?: string;
    placeholder?: string;
    isRequired?: boolean;
    value: string | number;
    label?: string;
    handleOnChange?: ChangeEventHandler<HTMLTextAreaElement>;
    errorMessage?: string;
    attributes?: InputHTMLAttributes<HTMLTextAreaElement>;
}
const TextArea = memo(
    forwardRef<HTMLTextAreaElement, InputProps>(
        (
            {
                id,
                name,
                isDisabled = false,
                additionalCss,
                value,
                errorMessage = '',
                handleOnChange,
                isRequired = false,
                label,
                placeholder = '',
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
                        <textarea
                            className={`min-h-16 block px-2 py-2 w-full text-sm bg-transparent rounded-lg border border-app-primary appearance-none focus:outline-none focus:ring-0 focus:border-app-primary peer ${disabledCss}`}
                            id={id}
                            name={name}
                            placeholder=""
                            title={placeholder}
                            cols={10}
                            rows={4}
                            value={value}
                            onChange={handleOnChange}
                            required={isRequired}
                            disabled={isDisabled}
                            {...attributes}
                            ref={ref}
                        />

                        {label && (
                            <label
                                htmlFor={id}
                                className={`
                                absolute text-sm font-medium text-app-primary dark:text-gray-400 duration-300 transform -translate-y-5 scale-75 top-2 z-10 origin-[0] bg-white px-2 peer-focus:px-2 peer-focus:text-app-primary peer-focus:dark:text-app-primary 
                                peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-6 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto start-1 ${disabledCss}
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

export default TextArea;
