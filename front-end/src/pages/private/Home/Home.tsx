import { useEffect } from 'react';
import { useAppDispatch } from '../../../hooks/appHooks';
import { setSubTitleInStore } from '../../../redux/slices/appSlice';

// HOME PAGE
const Home = () => {
    /* CONSTANTS */
    const dispatch = useAppDispatch();

    /* USE-EFFECT HOOKS */

    useEffect(() => {
        // set the header sub title in the store
        dispatch(setSubTitleInStore('home'));
    }, [dispatch]);

    return (
        <div className="page-container text-center mt-5">
            Welcome to the Inventory Management Application
        </div>
    );
};

export default Home;
