import { CSSProperties, useEffect, useState } from 'react';
import './Loader.css';

// contains an array of text which is used in the loaders.
const messages: string[] = [
    'Loading...',
    'Polishing pixels...',
    'Dialing in...',
    'Brewing data...',
    'Unpacking awesomeness...',
    'blending data...',
];

interface LoaderProps {
    message?: string;
    additionalCss?: string;
}

// primarily used for api loading.
const Loader = ({ message: messageFromProps, additionalCss = '' }: LoaderProps) => {
    const [message, setMessage] = useState('Loading...');

    // sets loader message.
    useEffect(() => {
        if (messageFromProps) {
            setMessage(messageFromProps);
        } else {
            // Get a random message from the array...
            const randomMessage = messages[Math.floor(Math.random() * messages.length)];
            setMessage(randomMessage);
        }
    }, [messageFromProps]);

    return <div className={`loader ${additionalCss}`} style={{ '--loader-message': `"${message}"` } as CSSProperties}></div>;
};
export default Loader;
