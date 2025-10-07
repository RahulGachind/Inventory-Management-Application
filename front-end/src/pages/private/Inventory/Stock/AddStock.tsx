import { ChangeEvent, forwardRef, useCallback, useMemo, useRef, useState } from 'react';
import { UpsertStockError, initialStockDetails, initialStockErrorDetails } from '.';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { Input } from '../../../../components/shared/Inputs';
import SearchableDropdown from '../../../../components/shared/Inputs/SearchableDropdown';
import { CommentBox } from '../../../../components/shared/List';
import { AppModal, ModalRef } from '../../../../components/shared/Modal';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { addStock } from '../../../../services/stockService';
import { filterComment } from '../../../../utils/filterUtil';
import { fixToDecimals, mapErrorResponseToFormError } from '../../../../utils/transformerUtil';
import { CustomComment } from '../../../../utils/types/entityTypes/commentType';
import { RawMaterial } from '../../../../utils/types/entityTypes/rawMaterialTypes';
import { UpsertStock } from '../../../../utils/types/entityTypes/stockTypes';
import { Supplier } from '../../../../utils/types/entityTypes/supplierTypes';
import { isFormInvalid } from '../../../../utils/validation';
import { isValidDate, isValidDecimal, isValidSelection } from '../../../../utils/validation/formatValidation';

interface AddStockProps {
    handleAddSuccess: () => void;
}

const AddStock = forwardRef<ModalRef, AddStockProps>(({ handleAddSuccess }, ref) => {
    const selectedUnit = useRef<string>('unit');

    /* states */

    const { isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [stockDetails, setStockDetails] = useState<UpsertStock>({ ...initialStockDetails });
    const [errorDetails, setErrorDetails] = useState<UpsertStockError>({ ...initialStockErrorDetails });
    const { rawMaterialList } = useAppSelector((state) => state[SliceIdentifier.RAW_MATERIAL]);
    const { supplierList } = useAppSelector((state) => state[SliceIdentifier.SUPPLIER]);

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = event.target;
        if (name === 'costPerUnit') {
            setStockDetails((prevData) => ({
                ...prevData,
                costPerUnit: Number(value),
                purchaseCost: fixToDecimals((prevData.stockQuantity ?? 0) * Number(value)),
            }));
        } else if (name === 'purchaseCost') {
            setStockDetails((prevData) => ({
                ...prevData,
                purchaseCost: Number(value),
                costPerUnit: fixToDecimals(Number(value) / (prevData.stockQuantity ?? 0)),
            }));
        } else if (name === 'stockQuantity') {
            setStockDetails((prevData) => ({
                ...prevData,
                stockQuantity: Number(value),
                purchaseCost: fixToDecimals(Number(value) * (prevData.costPerUnit ?? 0)),
            }));
        } else {
            setStockDetails((prevData) => ({ ...prevData, [name]: value }));
        }
    }

    function updateSupplier(supplier: Supplier) {
        setStockDetails((prevData) => ({ ...prevData, supplier: supplier.refId }));
    }

    function updateRawMaterial(rawMaterial: RawMaterial) {
        setStockDetails((prevData) => ({ ...prevData, rawMaterial: rawMaterial.refId }));
        selectedUnit.current = rawMaterial.metricUnit.name;
    }

    function updateComments(comment: CustomComment[]) {
        setStockDetails((prevData) => ({ ...prevData, comment }));
    }

    /* utility functions */

    const addToServer = useCallback(async () => {
        // construct stock details.
        const stock = { ...stockDetails };

        // filter out empty comments
        stock.comment = filterComment(stock.comment);

        // hit the API
        const response = await addStock(stock);

        // handle response
        if (response.isSuccess) {
            // close the modal
            typeof ref === 'object' && ref?.current?.closeModal();

            // get the list of stocks again.
            handleAddSuccess();
        } else {
            // update error details from the server in the local.
            setErrorDetails((prev) => ({
                ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertStockError),
            }));
        }
    }, [ref, stockDetails, handleAddSuccess]);

    const validateForm = useCallback(() => {
        // validate necessary fields
        const validationDetails = { ...initialStockErrorDetails };
        validationDetails.stockQuantity = isValidDecimal(stockDetails.stockQuantity, 3, true, 'Quantity');
        validationDetails.costPerUnit = isValidDecimal(stockDetails.costPerUnit, 2, true, 'Cost per unit');
        validationDetails.purchaseCost = isValidDecimal(stockDetails.purchaseCost, 2, true, 'Cost per unit');
        validationDetails.expiryDate = isValidDate(stockDetails.expiryDate, true, 'Expiry Date');
        validationDetails.supplier = isValidSelection<Supplier>(
            supplierList,
            'refId',
            stockDetails.supplier,
            true,
            'Supplier',
        );
        validationDetails.rawMaterial = isValidSelection<RawMaterial>(
            rawMaterialList,
            'refId',
            stockDetails.rawMaterial,
            true,
            'Raw material',
        );

        // update local state
        setErrorDetails(validationDetails);

        // trigger add action only if all the fields are valid.
        !isFormInvalid(validationDetails) && addToServer();
    }, [addToServer, stockDetails, supplierList, rawMaterialList]);

    // resets all the fields and validation errors
    const resetFields = useCallback(() => {
        setStockDetails({ ...initialStockDetails });
        setErrorDetails({ ...initialStockErrorDetails });
    }, []);

    // modal's footer JSX
    const footer = useMemo(
        () => (
            <div className="app-modal-footer">
                <SecondaryButton
                    handleOnClick={resetFields}
                    additionalCss="w-24 h-9"
                    buttonStyle="Primary"
                    isDisabled={isLoading}
                >
                    Reset
                </SecondaryButton>

                <PrimaryButton handleOnClick={validateForm} additionalCss="w-24 h-9" isDisabled={isLoading}>
                    {isLoading ? <Loader additionalCss="text-xs" message="Adding..." /> : <span>Add</span>}
                </PrimaryButton>
            </div>
        ),
        [resetFields, validateForm, isLoading],
    );

    return (
        <AppModal ref={ref} title="Add Stock" width={50} handleModalHide={resetFields} footer={footer}>
            <div className="flex flex-col">
                <div className="grid grid-cols-2 gap-x-3">
                    <SearchableDropdown<RawMaterial>
                        id="add_stock_raw_material"
                        label="Raw Material"
                        name="rawMaterial"
                        placeholder="Select any raw material from the list"
                        value={stockDetails.rawMaterial ?? ''}
                        data={rawMaterialList}
                        keyProperty="refId"
                        displayProperty="name"
                        handleValueChange={updateRawMaterial}
                        errorMessage={errorDetails.rawMaterial.message}
                        isRequired
                    />
                    <SearchableDropdown<Supplier>
                        id="add_stock_supplier"
                        label="Supplier"
                        name="supplier"
                        placeholder="Select any supplier from the list"
                        value={stockDetails.supplier ?? ''}
                        data={supplierList}
                        keyProperty="refId"
                        displayProperty="name"
                        handleValueChange={updateSupplier}
                        errorMessage={errorDetails.supplier.message}
                        isRequired
                    />
                </div>

                <div className="grid grid-cols-3 gap-x-3">
                    <Input
                        id="add_stock_stock_quantity"
                        name="stockQuantity"
                        label={`Quantity(${selectedUnit.current})`}
                        type="number"
                        value={stockDetails.stockQuantity ?? ''}
                        errorMessage={errorDetails.stockQuantity.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                        attributes={{ min: '0.001', step: '0.001' }}
                    />
                    <Input
                        id="add_stock_cost_per_unit"
                        name="costPerUnit"
                        label="Cost Per Unit"
                        type="number"
                        value={stockDetails.costPerUnit ?? ''}
                        errorMessage={errorDetails.costPerUnit.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                        attributes={{ min: '0.01', step: '0.01' }}
                    />
                    <Input
                        id="add_stock_purchase_cost"
                        name="purchaseCost"
                        label="Purchase Cost"
                        type="number"
                        value={stockDetails.purchaseCost ?? ''}
                        errorMessage={errorDetails.purchaseCost.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                        attributes={{ min: '0.01', step: '0.01' }}
                    />
                </div>

                <div className="grid grid-cols-4 gap-x-3">
                    <div className="col-span-2">
                        <Input
                            id="add_stock_expiry_date"
                            name="expiryDate"
                            label="Expiry Date"
                            type="date"
                            value={stockDetails.expiryDate ?? ''}
                            errorMessage={errorDetails.expiryDate.message}
                            handleOnChange={handleInputValueChange}
                            isRequired
                        />
                    </div>
                    <div className="col-span-3 mb-3">
                        <CommentBox title="Comments" items={stockDetails.comment ?? []} handleItemsChange={updateComments} />
                    </div>
                </div>
            </div>
        </AppModal>
    );
});

export default AddStock;
