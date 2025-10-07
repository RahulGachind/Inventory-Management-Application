import axios from "axios";
import { Factory, Filter, Plus } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SearchBox } from "../../../../components/Filter";
import Loader from "../../../../components/Loader/Loader";
import { PrimaryButton } from "../../../../components/shared/Buttons";
import { ModalRef } from "../../../../components/shared/Modal";
import { useAppSelector } from "../../../../hooks/appHooks";
import { SliceIdentifier } from "../../../../redux/slices";
import { getMultipleManufacturedProducts } from "../../../../services/manufacturedProductService";
import { CommonTableColumns } from "../../../../utils/constants/appConstants";
import { ManufacturedProductRoutes } from "../../../../utils/constants/routeConstants";
import { AppFilter, CustomResponseSchema, GetApiResponseSchema } from "../../../../utils/types/apiTypes";
import { ManufacturedProduct, ManufacturedProductFilter } from "../../../../utils/types/entityTypes/manufacturedProdType";
import ManuProductFilter from "./ManuProductFilter";
import ManufacturedProductTable from "./ManufacturedProductTable";

const ManufacturedProductHome = () => {
    /* constants */
    
    const filterRef = useRef<ModalRef>(null);    
    const navigate = useNavigate();
    
    /* states */

    const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [filter, setFilter] = useState<AppFilter & ManufacturedProductFilter>({
        count: 10,
        page: 1,
        orderColumn: CommonTableColumns.CREATED_DATE,
        isAscOrder: true,
    });
    const [data, setData] = useState<CustomResponseSchema<GetApiResponseSchema<ManufacturedProduct>>>({});

    /* UTILITY FUNCTIONS */

    // opens add manufactured product modal
    const handleAddOnClick = () => {
        navigate(ManufacturedProductRoutes.ADD);
    };

    // updates local filter state
    // this method is exposed to the component's children
    const updateFilter = useCallback((newFilter: AppFilter & ManufacturedProductFilter) => {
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

    // fetches manufactured product details from the server using filters.
    // this method is exposed to the component's children
    const fetchManufacturedProducts = useCallback(
        async (signal?: AbortSignal) => {
            try {
                const response = await getMultipleManufacturedProducts(filter, signal);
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

    // fetches manufactured product details.
    useEffect(() => {
        const abortController = new AbortController();
        fetchManufacturedProducts(abortController.signal);

        // abort the api on unmount.
        return () => abortController.abort();
    }, [fetchManufacturedProducts]);

    return (
        <>
            <ManuProductFilter ref={filterRef} updateFilter={updateFilter} initialDetails={filter} />

            <div className="page-container">
                <div className="page-header-container">
                    <div className="app-title-container">
                        <Factory className="app-title-icon" />
                        <span className="app-title">Manufactured Products</span>
                    </div>

                    <PrimaryButton
                        handleOnClick={handleAddOnClick}
                        buttonStyle="Primary"
                        additionalCss="mr-1"
                        isDisabled={fetchLoading}
                    >
                        {fetchLoading ? (
                            <Loader additionalCss="text-xs" message="Loading..." />
                        ) : (
                            <div className="app-centered-container gap-1">
                                <Plus strokeWidth={1.5} size={15} />
                                <span className="font-normal">Manufactured Product</span>
                            </div>
                        )}
                    </PrimaryButton>
                </div>

                <hr className="app-divider" />

                <div className="page-filter-container">
                    <div></div>
                    <div className="flex gap-2">
                        <button className="focus:outline-none" onClick={() => filterRef.current?.openModal?.()}>
                            <Filter className="app-button-link-icon" />
                        </button>

                        <SearchBox
                            id="manufactured_product_search"
                            placeholder="Search in products..."
                            handleSearch={updateFilter}
                            isDisabled={fetchLoading}
                        />
                    </div>
                </div>

                <ManufacturedProductTable data={data} filter={filter} updateFilter={updateFilter} />
            </div>
        </>
    );
};

export default ManufacturedProductHome;
