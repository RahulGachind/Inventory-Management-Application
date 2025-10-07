import axios from 'axios';
import { Plus, UserCog } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchBox } from '../../../components/Filter';
import Loader from '../../../components/Loader/Loader';
import { PrimaryButton } from '../../../components/shared/Buttons';
import { ModalRef } from '../../../components/shared/Modal';
import { useAppSelector } from '../../../hooks/appHooks';
import { SliceIdentifier } from '../../../redux/slices';
import { getMultipleSuppliers } from '../../../services/supplierService';
import { CommonTableColumns } from '../../../utils/constants/appConstants';
import { CustomResponseSchema, GetApiResponseSchema } from '../../../utils/types/apiTypes';
import { AppFilter } from '../../../utils/types/apiTypes';
import { Supplier } from '../../../utils/types/entityTypes/supplierTypes';
import AddSupplier from './AddSupplier';
import SupplierTable from './SupplierTable';

function SupplierHome() {
    /* CONSTANTS */

    const addSupplierRef = useRef<ModalRef>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    /* states */

    const { fetchLoading, isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [filter, setFilter] = useState<AppFilter>({
        count: 10,
        page: 1,
        orderColumn: CommonTableColumns.CREATED_DATE,
        isAscOrder: true,
    });
    const [data, setData] = useState<CustomResponseSchema<GetApiResponseSchema<Supplier>>>({});

    /* UTILITY FUNCTIONS */

    // opens add supplier modal
    const handleAddOnClick = () => {
        addSupplierRef.current?.openModal?.();
    };

    // updates local filter state
    // this method is exposed to the component's children
    const updateFilter = useCallback((newFilter: AppFilter) => {
        setFilter((prev) => {
            const modifiedFilter: AppFilter = { ...newFilter };

            // handle sorting
            if ('orderColumn' in newFilter) {
                // if the order column is same, update the sorting order else update new order column with ascending order.
                if (newFilter.orderColumn === prev.orderColumn) {
                    modifiedFilter.isAscOrder = !prev.isAscOrder;
                } else {
                    modifiedFilter.isAscOrder = false;
                    modifiedFilter.orderColumn = newFilter.orderColumn;
                }
            }
            return { ...prev, ...modifiedFilter };
        });
    }, []);

    // fetches supplier details from the server using filters.
    // this method is exposed to the component's children
    const fetchData = useCallback(async () => {
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        try {
            const response = await getMultipleSuppliers(filter, signal);
            setData(response);
        } catch (error) {
            if (axios.isCancel(error)) {
                return;
            }
            console.error(error);
        }
    }, [filter]);

    /* USE-EFFECT HOOKS */

    // fetches data on the initial render
    useEffect(() => {
        fetchData();

        // abort the api on unmount.
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [fetchData]);

    return (
        <div className="page-container">
            <div className="page-header-container">
                <div className="app-title-container">
                    <UserCog className="app-title-icon" />
                    <span className="app-title">Suppliers</span>
                </div>

                <PrimaryButton handleOnClick={handleAddOnClick} buttonStyle="Primary" isDisabled={fetchLoading || isLoading}>
                    {fetchLoading || isLoading ? (
                        <Loader additionalCss="text-xs" message="Loading..." />
                    ) : (
                        <div className="app-centered-container gap-1">
                            <Plus strokeWidth={1.5} size={15} />
                            <span className="font-normal">Supplier</span>
                        </div>
                    )}
                </PrimaryButton>
            </div>

            <hr className="app-divider" />

            <div className="page-filter-container">
                <div></div>
                <div className="w-1/4">
                    <SearchBox
                        id="supplier_search"
                        placeholder="Search in suppliers..."
                        handleSearch={updateFilter}
                        isDisabled={fetchLoading || isLoading}
                    />
                </div>
            </div>

            <>
                <SupplierTable data={data} filter={filter} updateFilter={updateFilter} fetchData={fetchData} />

                <AddSupplier ref={addSupplierRef} handleAddSuccess={fetchData} />
            </>
        </div>
    );
}

export default SupplierHome;
