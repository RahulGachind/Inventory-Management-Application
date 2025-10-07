import { ChangeEvent, forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { UpsertStockError, initialStockDetails, initialStockErrorDetails } from '.';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { Input } from '../../../../components/shared/Inputs';
import SearchableDropdown from '../../../../components/shared/Inputs/SearchableDropdown';
import { CommentBox } from '../../../../components/shared/List';
import { AppModal, ModalRef } from '../../../../components/shared/Modal';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { updateStock } from '../../../../services/stockService';
import { filterComment } from '../../../../utils/filterUtil';
import { compareAndConstructChanges, isObjectNull, neglectKeys } from '../../../../utils/objectUtil';
import { fixToDecimals, mapErrorResponseToFormError } from '../../../../utils/transformerUtil';
import { CustomComment } from '../../../../utils/types/entityTypes/commentType';
import { RawMaterial } from '../../../../utils/types/entityTypes/rawMaterialTypes';
import { Stock, UpsertStock } from '../../../../utils/types/entityTypes/stockTypes';
import { Supplier } from '../../../../utils/types/entityTypes/supplierTypes';
import { isFormInvalid } from '../../../../utils/validation';
import { isValidDate, isValidDecimal, isValidSelection } from '../../../../utils/validation/formatValidation';

interface ViewStockProps {
    initialDetails: Stock;
    handleUpdateSuccess: () => void;
}

const ViewStock = forwardRef<ModalRef, ViewStockProps>(({ initialDetails, handleUpdateSuccess }, ref) => {
    /* constants */

    // unit of the raw material selected
    const selectedUnit = useRef<string>('unit');

    /* states */

    const [stockDetails, setStockDetails] = useState<UpsertStock>(initialStockDetails);
    const [errorDetails, setErrorDetails] = useState<UpsertStockError>(initialStockErrorDetails);
    const [isEditMode, setIsEditMode] = useState(false);

    const { isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const { rawMaterialList } = useAppSelector((state) => state[SliceIdentifier.RAW_MATERIAL]);
    const { supplierList } = useAppSelector((state) => state[SliceIdentifier.SUPPLIER]);

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = event.target;

        // handle cost per unit and purchase cost change as they are dependent on each other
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

    const updateInServer = useCallback(async () => {
        // construct stock details.
        const stock = { ...stockDetails };

        // filter out empty comments
        stock.comment = filterComment(stock.comment);

        // construct changes
        const changes = compareAndConstructChanges<UpsertStock>(
            neglectKeys<Stock>(initialDetails, ['supplier', 'rawMaterial']) as UpsertStock,
            stock,
            'rawMaterial',
            'supplier',
            'stockCode',
        );

        // identify and construct other changes.
        const isSupplierUnchanged = initialDetails.supplier.refId === stock.supplier;
        !isSupplierUnchanged && (changes.supplier = stock.supplier);

        const isRawMaterialUnchanged = initialDetails.rawMaterial.refId === stock.rawMaterial;
        !isRawMaterialUnchanged && (changes.rawMaterial = stock.rawMaterial);

        // if there are no changes, close the modal else hit the API
        if (isObjectNull(changes) && isSupplierUnchanged && isRawMaterialUnchanged) {
            setIsEditMode(false);
        } else {
            // hit the API
            const response = await updateStock({ ...changes, refId: initialDetails.refId });

            // handle response
            if (response.isSuccess) {
                // close the modal
                typeof ref === 'object' && ref?.current?.closeModal();

                // get the list of stocks again.
                handleUpdateSuccess();
            } else {
                // update error details from the server in the local.
                setErrorDetails((prev) => ({
                    ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertStockError),
                }));
            }
        }
    }, [stockDetails, initialDetails, ref, handleUpdateSuccess]);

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
        !isFormInvalid(validationDetails) && updateInServer();
    }, [updateInServer, stockDetails, supplierList, rawMaterialList]);

    // resets all the fields and validation errors
    const resetFields = useCallback(() => {
        if (!isObjectNull(initialDetails)) {
            // set metric unit ref ID instead of the entire object
            const rawMaterialDetailsFromServer: UpsertStock = neglectKeys<Stock>(initialDetails, [
                'supplier',
                'refId',
                'rawMaterial',
            ]) as UpsertStock;
            rawMaterialDetailsFromServer.supplier = initialDetails.supplier.refId;
            rawMaterialDetailsFromServer.rawMaterial = initialDetails.rawMaterial.refId;

            setStockDetails(rawMaterialDetailsFromServer);
            setErrorDetails(initialStockErrorDetails);
            setIsEditMode(false);
        }
    }, [initialDetails]);

    // modal's footer JSX
    const footer = useMemo(
        () => (
            <div className="app-modal-footer">
                {isEditMode ? (
                    <>
                        <SecondaryButton
                            handleOnClick={resetFields}
                            additionalCss="w-24 h-9"
                            buttonStyle="Primary"
                            isDisabled={isLoading}
                        >
                            Cancel
                        </SecondaryButton>

                        <PrimaryButton handleOnClick={validateForm} additionalCss="w-24 h-9" isDisabled={isLoading}>
                            {isLoading ? <Loader additionalCss="text-xs" message="Updating..." /> : <span>Update</span>}
                        </PrimaryButton>
                    </>
                ) : (
                    <PrimaryButton handleOnClick={() => setIsEditMode(true)} additionalCss="w-24 h-9">
                        Edit
                    </PrimaryButton>
                )}
            </div>
        ),
        [validateForm, isLoading, isEditMode, resetFields],
    );

    useEffect(() => {
        resetFields();
    }, [resetFields]);

    return (
        <AppModal ref={ref} title="View Stock" width={50} handleModalHide={resetFields} footer={footer}>
            <div className="flex flex-col">
                <div className="grid grid-cols-2 gap-x-3">
                    <Input
                        id="add_stock_stock_code"
                        name="stockCode"
                        label={`Code`}
                        type="text"
                        value={stockDetails.stockCode ?? ''}
                        handleOnChange={() => {}}
                        isDisabled
                    />

                    <div></div>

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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
                        attributes={{ min: '0.01', step: '0.01' }}
                    />
                </div>

                <div className="grid grid-cols-4 gap-x-3">
                    <div className="col-span-2">
                        <Input
                            id="add_stock_expiryDate"
                            name="expiryDate"
                            label="Expiry Date"
                            type="date"
                            value={stockDetails.expiryDate ?? ''}
                            errorMessage={errorDetails.expiryDate.message}
                            handleOnChange={handleInputValueChange}
                            isRequired
                            isDisabled={!isEditMode}
                        />
                    </div>
                    <div className="col-span-3 mb-3">
                        <CommentBox
                            title="Comments"
                            items={stockDetails.comment ?? []}
                            handleItemsChange={updateComments}
                            isDisabled={!isEditMode}
                        />
                    </div>
                </div>
            </div>
        </AppModal>
    );
});

export default ViewStock;
