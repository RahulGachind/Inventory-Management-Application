import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { rootRouter } from './App';
import { store } from './redux/store';
import './main.css';

/**
 * Handles error thrown by the components.
 */
// function handleError(error: Error, info: ErrorInfo) {
//     console.error(error.message);
//     console.error(info);
// }

ReactDOM.createRoot(document.getElementById('root')!).render(
    <Provider store={store}>
        <RouterProvider router={rootRouter} />
    </Provider>,
);
