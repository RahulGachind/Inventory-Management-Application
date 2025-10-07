import { useEffect, useState } from 'react';
import { AlertType } from '.';
import { useAppDispatch } from '../../hooks/appHooks';
import { removeAlert } from '../../redux/slices/alertSlice';
import './Alert.css';

// Application alert message.
function Alert({ message, type }: AlertType) {
    const dispatch = useAppDispatch();
    const alertTimeout = 5000;

    /* STATES */
    const [alertMessage, setAlertMessage] = useState('');
    const [showAlert, setShowAlert] = useState(false);
    const [hideAlert, setHideAlert] = useState(false);

    /* UTILITY FUNCTIONS */

    function onClose() {
        setHideAlert(true);
    }

    /* USE-EFFECT HOOKS */

    // set the alert message.
    useEffect(() => {
        if (message) {
            setAlertMessage(message);
            setShowAlert(true);
        }

        return () => {
            dispatch(removeAlert(message));
        };

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [message]);

    // if the alert is shown, trigger hide action after 5 seconds.
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (showAlert) {
            timer = setTimeout(() => {
                setHideAlert(true);
            }, alertTimeout);
        }

        return () => clearTimeout(timer);
    }, [showAlert]);

    // remove the alert if the hide action is triggered.
    // this is helpful even if the user manually hides the alert
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (hideAlert) {
            timer = setTimeout(() => {
                dispatch(removeAlert(message));
                setShowAlert(false);
                setHideAlert(false);
            }, 200);
        }

        return () => {
            clearTimeout(timer);
        };

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hideAlert]);

    return (
        <>
            {showAlert &&
                (type === 'Error' ? (
                    <div
                        className={`alert flex items-center align-middle w-full h-10 text-sm px-4 bg-gradient-to-tr from-black to-gray-600 text-white ${
                            hideAlert ? 'hide' : ''
                        }`}
                    >
                        <div className="flex-none">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 16 16"
                                fill="currentColor"
                                className="h-4 w-4"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M11.46.146A.5.5 0 0 0 11.107 0H4.893a.5.5 0 0 0-.353.146L.146 4.54A.5.5 0 0 0 0 4.893v6.214a.5.5 0 0 0 .146.353l4.394 4.394a.5.5 0 0 0 .353.146h6.214a.5.5 0 0 0 .353-.146l4.394-4.394a.5.5 0 0 0 .146-.353V4.893a.5.5 0 0 0-.146-.353zm-6.106 4.5L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 1 1 .708-.708"
                                    clipRule="evenodd"
                                ></path>
                            </svg>
                        </div>
                        <div className="flex-grow mx-3 overflow-hidden truncate pb-0.5">{alertMessage}</div>
                        <button
                            className="flex-none select-none text-center text-xs font-bold uppercase text-white transition-all hover:bg-white/10 active:bg-white/30 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
                            type="button"
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </div>
                ) : type === 'Success' ? (
                    <div
                        className={`alert flex items-center align-middle w-full h-10 text-sm px-4 bg-gradient-to-tr from-green-800 to-green-700 text-white ${
                            hideAlert ? 'hide' : ''
                        }`}
                    >
                        <div className="flex-none">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 16 16"
                                fill="currentColor"
                                className="h-4 w-4"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm10.03 4.97a.75.75 0 0 1 .011 1.05l-3.992 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.75.75 0 0 1 1.08-.022z"
                                    clipRule="evenodd"
                                ></path>
                            </svg>
                        </div>
                        <div className="flex-grow mx-3 truncate pb-0.5">{alertMessage}</div>
                        <button
                            className="flex-none select-none text-center text-xs font-bold uppercase text-white transition-all hover:bg-white/10 active:bg-white/30 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
                            type="button"
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </div>
                ) : type === 'Warning' ? (
                    <div
                        className={`alert flex items-center align-middle w-full h-10 text-sm px-4 bg-gradient-to-tr from-amber-800 to-amber-700 text-white ${
                            hideAlert ? 'hide' : ''
                        }`}
                    >
                        <div className="flex-none">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 16 16"
                                fill="currentColor"
                                className="h-4 w-4"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5m.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2"
                                    clipRule="evenodd"
                                ></path>
                            </svg>
                        </div>
                        <div className="flex-grow mx-3 overflow-hidden truncate pb-0.5">{alertMessage}</div>
                        <button
                            className="flex-none select-none text-center text-xs font-bold uppercase text-white transition-all hover:bg-white/10 active:bg-white/30 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
                            type="button"
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </div>
                ) : null)}
        </>
    );
}

export default Alert;
