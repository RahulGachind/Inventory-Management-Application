import { ChangeEvent, forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { Checkbox } from '../../../../components/shared/Inputs';
import { AppModal, ModalRef } from '../../../../components/shared/Modal';
import { capitalizeFirstLetter } from '../../../../utils/commonUtil';
import { ProductCategory } from '../../../../utils/constants/typeConstants';
import { ProductCategoryType } from '../../../../utils/types/commonTypes';
import { ProductDefinitionFilter as ProductDefinitionFilterType } from '../../../../utils/types/entityTypes/productDefType';

interface ProductDefinitionFilterProps {
    updateFilter: (filter: ProductDefinitionFilterType) => void;
    initialDetails: ProductDefinitionFilterType;
}

const ProductDefinitionFilter = forwardRef<ModalRef, ProductDefinitionFilterProps>(
    ({ updateFilter, initialDetails }, ref) => {
        /* states */
        const [filter, setFilter] = useState<ProductDefinitionFilterType>({ category: [] });

        /* functions */

        // add or remove category from the filter
        function handleCategoryCheck(event: ChangeEvent<HTMLInputElement>, category: ProductCategoryType) {
            const updatedFilterOptions = JSON.parse(JSON.stringify(filter)) as ProductDefinitionFilterType;

            if (event.target.checked) {
                updatedFilterOptions.category?.push(category);
            } else {
                updatedFilterOptions.category = updatedFilterOptions.category?.filter(
                    (existingCategory) => existingCategory !== category,
                );
            }

            setFilter(updatedFilterOptions);
        }

        // sends the updated filters to the parent.
        const applyFilter = useCallback(() => {
            updateFilter(filter);

            // close the modal
            typeof ref === 'object' && ref?.current?.closeModal();
        }, [filter, ref, updateFilter]);

        // resets the filter to initial details
        const setToInitialDetails = useCallback(() => {
            setFilter({ category: initialDetails.category ?? [] });
        }, [initialDetails]);

        // modal's footer JSX
        const footer = useMemo(
            () => (
                <div className="app-modal-footer">
                    <SecondaryButton handleOnClick={() => setFilter({ category: [] })}>Reset</SecondaryButton>
                    <PrimaryButton handleOnClick={applyFilter}>Apply</PrimaryButton>
                </div>
            ),
            [applyFilter],
        );

        // resets the filter to initial details on load
        useEffect(() => {
            setToInitialDetails();
        }, [setToInitialDetails]);

        return (
            <AppModal ref={ref} title="Filter" width={50} footer={footer} handleModalHide={setToInitialDetails}>
                <div className="mt-2 flex flex-col">
                    <span className="app-form-label">Category</span>
                    <div className="flex flex-wrap">
                        {Object.values(ProductCategory).map((category) => {
                            const isChecked = filter.category?.includes(category) || false;

                            return (
                                <Checkbox
                                    key={category}
                                    id={`${category}_checkbox`}
                                    isChecked={isChecked}
                                    label={capitalizeFirstLetter(category)}
                                    handleOnChange={(event) => handleCategoryCheck(event, category)}
                                    additionalCss="mb-1 text-md mr-4"
                                />
                            );
                        })}
                    </div>
                </div>
            </AppModal>
        );
    },
);

export default ProductDefinitionFilter;
