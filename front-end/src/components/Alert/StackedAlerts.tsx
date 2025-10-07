import { memo } from 'react';
import { useAppSelector } from '../../hooks/appHooks';
import { Alert } from '.';

// stacks the list of alerts using the data from the store.
const StackedAlerts = memo(() => {
    // alert list from store.
    const { alertData } = useAppSelector((state) => state.alert);

    return (
        <>
            {alertData.map((alert, index) => (
                <Alert key={`${alert.message}_${index}`} {...alert} />
            ))}
        </>
    );
});

export default StackedAlerts;
