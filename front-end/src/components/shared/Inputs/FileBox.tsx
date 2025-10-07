import { ChangeEventHandler, forwardRef, memo, useEffect, useState } from 'react';
import { getActualFileName } from '../../../utils/transformerUtil';

type FileBoxProps = {
    id: string;
    name: string;
    placeholder?: string;
    isRequired?: boolean;
    isDisabled?: boolean;
    label?: string;
    additionalCss?: string;
    instructions?: string;
    handleOnChange: ChangeEventHandler<HTMLInputElement>;
    handleReset?: () => void;
    errorMessage?: string;
    allowMultiple?: boolean;
    value: File | File[] | null;
};

// CUSTOM STYLED - APP FILE BOX TO GET FILE INPUTS.
const FileBox = memo(
    forwardRef<HTMLInputElement, FileBoxProps>(
        (
            {
                id,
                name,
                placeholder = '',
                isRequired = false,
                isDisabled = false,
                additionalCss,
                label,
                errorMessage = '',
                instructions,
                handleOnChange,
                allowMultiple = false,
                value,
                handleReset,
            },
            ref,
        ) => {
            const divClassName = `w-full ${additionalCss || 'mb-5'}`;
            const [fileNames, setFileNames] = useState<string>('');

            // set file names in the file-box.
            useEffect(() => {
                if (value !== null) {
                    if (typeof value === 'object') {
                        setFileNames(getActualFileName((value as File).name));
                    } else if (Array.isArray(value)) {
                        const fileNameList = (value as File[]).map((file) => getActualFileName(file.name));
                        setFileNames(fileNameList.join(', '));
                    }
                } else {
                    setFileNames('');
                }
            }, [value]);

            return (
                <div className={divClassName}>
                    {label && (
                        <>
                            <label htmlFor={id} className="app-label">
                                {label || placeholder}
                            </label>
                            {isRequired && <span className="app-required">*</span>}
                        </>
                    )}

                    <div className="mt-2 flex justify-center rounded-lg border-2 border-dashed border-app-primary px-4 py-4">
                        <div className="text-center">
                            <div className="flex text-sm justify-center leading-6 text-gray-600">
                                <label
                                    htmlFor={id}
                                    className="relative cursor-pointer rounded-md bg-white font-semibold text-app-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-app-primary focus-within:ring-offset-2 hover:text-app-primary"
                                >
                                    <span className="font-semibold text-app-brown">Upload a file</span>

                                    <input
                                        id={id}
                                        name={name}
                                        type="file"
                                        className="sr-only cursor-pointer"
                                        required={isRequired}
                                        disabled={isDisabled}
                                        onChange={handleOnChange}
                                        multiple={allowMultiple}
                                        ref={ref} // Reference the internal inputRef
                                    />
                                </label>

                                <p className="pl-1">or drag and drop</p>
                            </div>

                            {instructions && <p className="text-xs leading-5 text-gray-600">{instructions}</p>}

                            {fileNames && (
                                <p className="mt-1 text-xs leading-5 text-gray-900">Uploaded Files: {fileNames}</p>
                            )}

                            {value && (
                                <small className="cursor-pointer text-red-700" onClick={handleReset}>
                                    Clear uploads
                                </small>
                            )}
                        </div>
                    </div>

                    {errorMessage && <span className="app-error-message">{errorMessage}</span>}
                </div>
            );
        },
    ),
);

export default FileBox;
