import { ChangeEventHandler, InputHTMLAttributes, memo } from 'react';

interface RadioProps {
    id: string;
    name: string;
    checked: boolean;
    value: string;
    isDisabled?: boolean;
    handleOnChange?: ChangeEventHandler<HTMLInputElement>;
    attributes?: InputHTMLAttributes<HTMLInputElement>;
    additionalCss?: string;
}

const Radio = memo(
    ({ id, name, checked, value, handleOnChange, isDisabled = false, attributes = {}, additionalCss = '' }: RadioProps) => {
        return (
            <div className={additionalCss}>
                <input
                    className="w-4 h-4 bg-gray-100 border-gray-300"
                    type="radio"
                    name={name}
                    id={id}
                    checked={checked}
                    value={value}
                    onChange={handleOnChange}
                    disabled={isDisabled}
                    {...attributes}
                />
            </div>
        );
    },
);

export default Radio;
