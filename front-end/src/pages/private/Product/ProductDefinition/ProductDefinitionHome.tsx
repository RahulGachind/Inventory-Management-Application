import axios from 'axios';
import { Filter, Package, Plus } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchBox } from '../../../../components/Filter';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton } from '../../../../components/shared/Buttons';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { getMultipleProductDefinitions } from '../../../../services/productDefService';
import { CommonTableColumns } from '../../../../utils/constants/appConstants';
import { CustomResponseSchema, GetApiResponseSchema } from '../../../../utils/types/apiTypes';
import { AppFilter } from '../../../../utils/types/apiTypes';
import {
    ProductDefinition,
    ProductDefinitionFilter as ProductDefinitionFilterType,
} from '../../../../utils/types/entityTypes/productDefType';
import ProductDefinitionTable from './ProductDefinitionTable';
import { useNavigate } from 'react-router-dom';
import { ModalRef } from '../../../../components/shared/Modal';
import ProductDefinitionFilter from './ProductDefinitionFilter';
import { ProductDefRoutes } from '../../../../utils/constants/routeConstants';

const ProductDefinitionHome = () => {
    /* constants */
    const filterRef = useRef<ModalRef>(null);
    const navigate = useNavigate();

    /* states */

    const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [filter, setFilter] = useState<AppFilter & ProductDefinitionFilterType>({
        count: 10,
        page: 1,
        orderColumn: CommonTableColumns.CREATED_DATE,
        isAscOrder: true,
    });
    const [data, setData] = useState<CustomResponseSchema<GetApiResponseSchema<ProductDefinition>>>({});

    // if the category filter is selected, the state helps to indicate the table component to hide category column.
    const [canShowCategoryColumn, setCanShowCategoryColumn] = useState(true);

    /* UTILITY FUNCTIONS */

    // navigates to add page
    const handleAddOnClick = () => {
        navigate(ProductDefRoutes.ADD);
    };

    // updates local filter state
    // this method is exposed to the component's children
    const updateFilter = useCallback((newFilter: AppFilter & ProductDefinitionFilterType) => {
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

            // handle category filter
            // hide the category column in the table.
            if ('category' in newFilter) {
                setCanShowCategoryColumn(!newFilter.category?.length);
            }

            return { ...prev, ...modifiedFilter };
        });
    }, []);

    // fetches stock details from the server using filters.
    // this method is exposed to the component's children
    const fetchProductDefinitions = useCallback(
        async (signal?: AbortSignal) => {
            try {
                const response = await getMultipleProductDefinitions(filter, signal);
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
        fetchProductDefinitions(abortController.signal);

        // abort the api on unmount.
        return () => abortController.abort();
    }, [fetchProductDefinitions]);

    useEffect(() => {
        console.log(filter);
    }, [filter]);

    return (
        <>
            <ProductDefinitionFilter ref={filterRef} updateFilter={updateFilter} initialDetails={filter} />

            <div className="page-container">
                <div className="page-header-container">
                    <div className="app-title-container">
                        <Package className="app-title-icon" />
                        <span className="app-title">Product Definitions</span>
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
                                <span className="font-normal">Product Definition</span>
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
                            id="product_definition_search"
                            placeholder="Search in products..."
                            handleSearch={updateFilter}
                            isDisabled={fetchLoading}
                        />
                    </div>
                </div>

                <ProductDefinitionTable
                    data={data}
                    filter={filter}
                    updateFilter={updateFilter}
                    canShowCategoryColumn={canShowCategoryColumn}
                />
            </div>
        </>
    );
};

export default ProductDefinitionHome;
