import { forwardRef, memo, useImperativeHandle, useState } from 'react';
import { ModalProps, ModalRef } from '.';
import Info from '../../../assets/icons/info.svg';

// MODAL TO SHOW WARNING MESSAGES WITH CONFIRMATION.
const WarningModal = memo(
    forwardRef<ModalRef, ModalProps>(
        (
            {
                children,
                positiveButtonName = "Yes, I'm sure",
                negativeButtonName = 'No, cancel',
                handleNegativeOnClick,
                handlePositiveOnClick,
            },
            ref,
        ) => {
            const [isOpen, setIsOpen] = useState(false);

            // update reference object.
            useImperativeHandle(
                ref,
                () => ({
                    closeModal,
                    openModal,
                }),
                [],
            );

            /* UTILITY FUNCTIONS */

            function openModal() {
                setIsOpen(true);
            }

            function closeModal() {
                setIsOpen(false);
            }

            return (
                <>
                    {isOpen && (
                        <div
                            tabIndex={-1}
                            className="flex justify-center bg-app-transparent fixed top-0 right-0 left-0 z-50 h-[calc(100%)] max-h-screen"
                        >
                            <div className="p-4 w-full">
                                <div className="relative bg-white rounded-lg shadow">
                                    <div className="p-4 md:p-5 text-center">
                                        <img src={Info} alt="Info" className="mx-auto" />

                                        <div className="mt-3 mb-6">{children}</div>

                                        <button
                                            type="button"
                                            className="text-white bg-red-600 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm inline-flex items-center px-5 py-2.5 text-center"
                                            onClick={handlePositiveOnClick}
                                        >
                                            {positiveButtonName}
                                        </button>

                                        <button
                                            type="button"
                                            className="py-2.5 px-5 ms-3 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100"
                                            onClick={handleNegativeOnClick}
                                        >
                                            {negativeButtonName}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            );
        },
    ),
);

export default WarningModal;
