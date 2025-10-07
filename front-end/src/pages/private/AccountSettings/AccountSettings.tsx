import { useEffect } from "react";
import { useAppDispatch } from "../../../hooks/appHooks";
import { setSubTitleInStore } from "../../../redux/slices/appSlice";

function AccountSettings() {
    /* CONSTANTS */
    const dispatch = useAppDispatch();

    /* USE-EFFECT HOOKS */

    useEffect(() => {
        // set the header sub title in the store
        dispatch(setSubTitleInStore('account settings'));
    }, [dispatch]);
    
    return <div>AccountSettings</div>;
}

export default AccountSettings;
