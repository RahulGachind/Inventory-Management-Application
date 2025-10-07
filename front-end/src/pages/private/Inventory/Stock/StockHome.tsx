import axios from 'axios';
import { ClipboardList, Plus } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchBox } from '../../../../components/Filter';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton } from '../../../../components/shared/Buttons';
import { ModalRef } from '../../../../components/shared/Modal';
import { useAppDispatch, useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { setRawMaterialListRedux } from '../../../../redux/slices/rawMaterialSlice';
import { setSupplierListReducer } from '../../../../redux/slices/supplierSlice';
import { getMultipleRawMaterials } from '../../../../services/rawMaterialService';
import { getMultipleStocks } from '../../../../services/stockService';
import { getMultipleSuppliers } from '../../../../services/supplierService';
import { CommonTableColumns } from '../../../../utils/constants/appConstants';
import { AppFilter, CustomResponseSchema, GetApiResponseSchema } from '../../../../utils/types/apiTypes';
import { Stock } from '../../../../utils/types/entityTypes/stockTypes';
import AddStock from './AddStock';
import StockTable from './StockTable';

const StockHome = () => {
    /* CONSTANTS */

    const addStockRef = useRef<ModalRef>(null);

    /* states */

    const { fetchLoading,isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const dispatch = useAppDispatch();
    const [filter, setFilter] = useState<AppFilter>({
        count: 10,
        page: 1,
        orderColumn: CommonTableColumns.UPDATED_DATE,
        isAscOrder: true,
    });
    const [data, setData] = useState<CustomResponseSchema<GetApiResponseSchema<Stock>>>({});

    /* UTILITY FUNCTIONS */

    // opens add stock modal
    const handleAddOnClick = () => {
        addStockRef.current?.openModal?.();
    };

    // updates local filter state
    // this method is exposed to the component's children
    const updateFilter = useCallback((newFilter: AppFilter) => {
        setFilter((prev) => {
            const modifiedFilter: AppFilter = { ...newFilter };

            // handle sorting
            if ('orderColumn' in newFilter) {
                if (modifiedFilter.orderColumn === 'rawMaterialName') modifiedFilter.orderColumn = 'rawMaterial';
                else if (modifiedFilter.orderColumn === 'supplierName') modifiedFilter.orderColumn = 'supplier';
                else if (modifiedFilter.orderColumn === 'statusBadge') modifiedFilter.orderColumn = 'status';

                // if the order column is same, update the sorting order else update new order column with ascending order.
                modifiedFilter.isAscOrder = modifiedFilter.orderColumn === prev.orderColumn ? !prev.isAscOrder : false;
            }

            return { ...prev, ...modifiedFilter };
        });
    }, []);

    // fetches stock details from the server using filters.
    // this method is exposed to the component's children
    const fetchStocks = useCallback(
        async (signal?: AbortSignal) => {
            try {
                const response = await getMultipleStocks(filter, signal);
                setData(response);
            } catch (error) {
                if (axios.isCancel(error)) {
                    return;
                }
                console.error(error);
            }
        },
        [filter],
    );

    /* USE-EFFECT HOOKS */

    // fetches stock details.
    useEffect(() => {
        const abortController = new AbortController();
        fetchStocks(abortController.signal);

        // abort the api on unmount.
        return () => abortController.abort();
    }, [fetchStocks]);

    // fetches raw material data
    useEffect(() => {
        const abortController = new AbortController();
        const fetchRawMaterials = async () => {
            try {
                const response = await getMultipleRawMaterials({}, abortController.signal);

                // update the store.
                response.isSuccess && dispatch(setRawMaterialListRedux(response.data?.items ?? []));
            } catch (error) {
                if (axios.isCancel(error)) {
                    return;
                }
                console.error(error);
            }
        };

        fetchRawMaterials();

        // abort the api on unmount.
        return () => abortController.abort();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // fetches supplier data
    useEffect(() => {
        const abortController = new AbortController();
        const fetchSuppliers = async () => {
            try {
                const response = await getMultipleSuppliers({}, abortController.signal);

                // update the store.
                response.isSuccess && dispatch(setSupplierListReducer(response.data?.items ?? []));
            } catch (error) {
                if (axios.isCancel(error)) {
                    return;
                }
                console.error(error);
            }
        };

        fetchSuppliers();

        // abort the api on unmount.
        return () => abortController.abort();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="page-container">
            <div className="page-header-container">
                <div className="app-title-container">
                    <ClipboardList className="app-title-icon" />
                    <span className="app-title">Stocks</span>
                </div>
                <PrimaryButton
                    handleOnClick={handleAddOnClick}
                    buttonStyle="Primary"
                    additionalCss="mr-1"
                    isDisabled={fetchLoading || isLoading}
                >
                    {fetchLoading || isLoading ? (
                        <Loader additionalCss="text-xs" message="Loading..." />
                    ) : (
                        <div className="app-centered-container gap-1">
                            <Plus strokeWidth={1.5} size={15} />
                            <span className="font-normal">Stock</span>
                        </div>
                    )}
                </PrimaryButton>
            </div>

            <hr className="app-divider" />

            <div className="page-filter-container">
                <div></div>
                <div className="w-1/4">
                    <SearchBox
                        id="stock_search"
                        placeholder="Search in stocks..."
                        handleSearch={updateFilter}
                        isDisabled={fetchLoading || isLoading}
                    />
                </div>
            </div>

            <StockTable data={data} filter={filter} updateFilter={updateFilter} fetchData={fetchStocks} />

            <AddStock ref={addStockRef} handleAddSuccess={fetchStocks} />
        </div>
    );
};

export default StockHome;
