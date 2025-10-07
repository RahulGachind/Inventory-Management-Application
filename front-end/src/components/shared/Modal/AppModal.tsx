import { CircleX } from 'lucide-react';
import { forwardRef, memo, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ModalProps, ModalRef } from '.';
import { PrimaryButton, SecondaryButton } from '../Buttons';
import './Modal.css';

// COMMON MODAL WITH HEADER, BODY AND FOOTER.
const AppModal = memo(
    forwardRef<ModalRef, ModalProps>(
        (
            {
                title,
                icon: Icon,
                children,
                handleNegativeOnClick = () => {},
                handlePositiveOnClick = () => {},
                negativeButtonName = 'Cancel',
                positiveButtonName = 'Ok',
                handleModalHide,
                width = 75,
                footer = null,
            },
            ref,
        ) => {
            const hasMounted = useRef(false);
            const [isOpen, setIsOpen] = useState(false);

            // update reference object.
            useImperativeHandle(
                ref,
                () => ({
                    closeModal,
                    openModal,
                }),
                // eslint-disable-next-line react-hooks/exhaustive-deps
                [],
            );

            /* UTILITY FUNCTIONS */

            function openModal() {
                setIsOpen(true);
            }

            function closeModal() {
                setIsOpen(false);
            }

            /* USE-EFFECT HOOKS */

            // handles modal close event.
            useEffect(() => {
                // don't execute this hook on the first render.
                if (!hasMounted.current) {
                    hasMounted.current = true;
                    return;
                }

                if (!isOpen) handleModalHide?.();
            }, [isOpen, handleModalHide]);

            return (
                <>
                    {isOpen && (
                        <div
                            tabIndex={-1}
                            className="flex justify-center bg-app-transparent fixed top-0 right-0 left-0 z-40 h-[calc(100%)] max-h-screen"
                        >
                            <div className={`p-4 w-full`} style={{ maxWidth: `${width}%` }}>
                                <div className="relative bg-white rounded-2xl shadow">
                                    {/* HEADER */}
                                    <div className="flex items-center justify-between px-4 py-3 rounded-t border-b border-app-highlight">
                                        <div className="app-title-container">
                                            {Icon && <Icon size={18} />}
                                            <span className="text-xl font-medium">{title}</span>
                                        </div>
                                        <button className="focus:outline-none" onClick={closeModal}>
                                            <CircleX strokeWidth={1.5} />
                                        </button>
                                    </div>

                                    {/* BODY */}
                                    <div className="py-4 px-5 space-y-4 h-100 overflow-y-auto max-h-[75vh]">{children}</div>

                                    {/* FOOTER */}
                                    {footer ? (
                                        footer
                                    ) : (
                                        <div className="app-modal-footer">
                                            <SecondaryButton
                                                handleOnClick={handleNegativeOnClick}
                                                additionalCss="w-24 h-9"
                                                buttonStyle="Primary"
                                            >
                                                {negativeButtonName}
                                            </SecondaryButton>

                                            <PrimaryButton handleOnClick={handlePositiveOnClick} additionalCss="w-24 h-9">
                                                {positiveButtonName}
                                            </PrimaryButton>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </>
            );
        },
    ),
);

export default AppModal;
