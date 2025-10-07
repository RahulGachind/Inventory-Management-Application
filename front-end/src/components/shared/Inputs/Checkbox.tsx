import { ChangeEventHandler, memo } from 'react';

interface CheckBoxProps {
    id: string;
    isChecked: boolean;
    handleOnChange: ChangeEventHandler<HTMLInputElement>;
    label?: string;
    isDisabled?: boolean;
    isRequired?: boolean;
    additionalCss?: string;
    errorMessage?: string;
}

// CUSTOM STYLED - APP CHECKBOX.
const Checkbox = memo(
    ({
        handleOnChange,
        id,
        isChecked,
        additionalCss,
        errorMessage,
        isDisabled = false,
        isRequired = false,
        label,
    }: CheckBoxProps) => {
        const divClassName = `flex items-center ${additionalCss || 'mb-4'}`;

        return (
            <div className={divClassName}>
                <input
                    id={id}
                    type="checkbox"
                    checked={isChecked}
                    className="w-4 h-4 border border-gray-400 bg-gray-50 focus:ring-1 focus:ring-app-primary"
                    required={isRequired}
                    disabled={isDisabled}
                    onChange={handleOnChange}
                />
                {label && (
                    <label htmlFor={id} className="ms-2">
                        {label}
                    </label>
                )}
                {errorMessage && <span className="app-required text-sm">{errorMessage}</span>}
            </div>
        );
    },
);

export default Checkbox;
