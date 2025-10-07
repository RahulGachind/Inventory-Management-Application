import axios from 'axios';
import { Grid2x2Plus, Pencil, Save, Trash, X } from 'lucide-react';
import { ChangeEvent, memo, useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/appHooks';
import { SliceIdentifier } from '../../redux/slices';
import { setRawMaterialListRedux } from '../../redux/slices/rawMaterialSlice';
import { getMultipleRawMaterials } from '../../services/rawMaterialService';
import { findItemInArray } from '../../utils/filterUtil';
import { constructFormErrorObject } from '../../utils/transformerUtil';
import { UpsertFormulaItem } from '../../utils/types/entityTypes/formulaType';
import { RawMaterial } from '../../utils/types/entityTypes/rawMaterialTypes';
import { ValidationError } from '../../utils/types/validationTypes';
import { isFormInvalid } from '../../utils/validation';
import { isValidDecimal, isValidSelection } from '../../utils/validation/formatValidation';
import SearchableDropdown from '../shared/Inputs/SearchableDropdown';
import '../shared/Table/Table.css';
import './Formula.css';

interface FormulaProps {
    id: string;
    items: UpsertFormulaItem[];
    isDisabled?: boolean;
    handleFormulaChange: (items: UpsertFormulaItem[]) => void;
    errorMessage?: string;
}

interface IFormulaTable extends Partial<UpsertFormulaItem> {
    unit?: string;
    rawMaterialError?: string;
    quantityError?: string;
}

type UpsertFormulaError = Record<'rawMaterial' | 'quantity', ValidationError>;

const Formula = memo(({ id, items, isDisabled = false, handleFormulaChange, errorMessage }: FormulaProps) => {
    /* constants */
    const isNewRow = useRef(false);
    const abortControllerRef = useRef<AbortController | null>(null);
    const dispatch = useAppDispatch();

    /* states */

    const { rawMaterialList } = useAppSelector((state) => state[SliceIdentifier.RAW_MATERIAL]);
    const [editingRow, setEditingRow] = useState<number | null>(null);
    const [tableData, setTableData] = useState<IFormulaTable[]>([]);
    const [filteredRawMaterials, setFilteredRawMaterials] = useState<RawMaterial[]>([]);

    /* input events */

    function handleRawMaterialChange(rawMaterial: RawMaterial, impactIndex: number) {
        // update the details of the raw material at the specified index(impactIndex) in the array
        setTableData((prevData) =>
            prevData.map((item, index) => {
                // update the raw material refId and its unit's name.
                if (index === impactIndex) {
                    return { ...item, rawMaterial: rawMaterial.refId, unit: rawMaterial.metricUnit.name };
                } else {
                    return item;
                }
            }),
        );
    }

    function handleQuantityChange(event: ChangeEvent<HTMLInputElement>, impactIndex: number) {
        // update the quantity at the specified index(impactIndex) in the array
        const { value = '' } = event.target;
        setTableData((prevData) =>
            prevData.map((item, index) => {
                if (index === impactIndex) {
                    return { ...item, quantity: Number(value) };
                } else {
                    return item;
                }
            }),
        );
    }

    /* button events */

    function addRow() {
        // add an empty row and make it as currently editing row.
        setTableData((prev) => [...prev, {}]);
        setEditingRow(tableData.length);
        isNewRow.current = true;
    }

    function removeItem(index: number) {
        const updatedFormula: UpsertFormulaItem[] = tableData.toSpliced(index, 1).map((item) => ({
            rawMaterial: item.rawMaterial!,
            quantity: item.quantity!,
        }));
        handleFormulaChange(updatedFormula);
    }

    function handleEditOnClick(index: number) {
        // set the specified row as the row being edited
        setEditingRow(index);
        isNewRow.current = false;
    }

    function handleCancelOnClick(impactIndex: number) {
        // set no row being edited.
        setEditingRow(null);

        // remove the current row if it is a new row, that is not yet saved else reset the current row's data to its original details.
        if (isNewRow.current) {
            setTableData((prev) => prev.toSpliced(-1, 1));
        } else {
            // find the current item.
            const currentItem = items.at(impactIndex);

            if (currentItem) {
                // get the complete raw material details.
                const rawMaterial = findItemInArray<RawMaterial>(rawMaterialList, 'refId', currentItem.rawMaterial);

                // update the table data array at the specified index(impactIndex).
                setTableData((prev) =>
                    prev.map((item, index) => {
                        if (index === impactIndex) {
                            return {
                                rawMaterial: currentItem.rawMaterial,
                                quantity: currentItem.quantity,
                                unit: rawMaterial?.metricUnit.name,
                            };
                        } else {
                            return item;
                        }
                    }),
                );
            }
        }
    }

    function handleSaveOnClick(impactIndex: number) {
        // get the item details from the table data array
        const formulaItem = tableData.at(impactIndex);

        // validate details.
        const validationDetails: UpsertFormulaError = constructFormErrorObject([
            'rawMaterial',
            'quantity',
        ]) as UpsertFormulaError;
        validationDetails.rawMaterial = isValidSelection<RawMaterial>(
            rawMaterialList,
            'refId',
            formulaItem?.rawMaterial,
            true,
            'It',
        );
        validationDetails.quantity = isValidDecimal(formulaItem?.quantity, 3, true, 'It');

        // update validation details in the table data array at the specified index(impactIndex)
        setTableData((prevData) =>
            prevData.map((item, index) => {
                if (index === impactIndex) {
                    return {
                        ...item,
                        rawMaterialError: validationDetails.rawMaterial.message,
                        quantityError: validationDetails.quantity.message,
                    };
                } else {
                    return item;
                }
            }),
        );

        // if all the details are valid, send the constructed data to the parent component
        const isValid = !isFormInvalid(validationDetails);
        if (isValid) {
            const updatedFormula: UpsertFormulaItem[] = tableData.map((item) => ({
                rawMaterial: item.rawMaterial!,
                quantity: item.quantity!,
            }));
            handleFormulaChange(updatedFormula);
            setEditingRow(null);
        }
    }

    /* utility functions */

    function getRawMaterialName(rawMaterialID: string) {
        const rawMaterial = findItemInArray<RawMaterial>(rawMaterialList, 'refId', rawMaterialID);
        return rawMaterial ? rawMaterial.name : 'Raw Material';
    }

    /* use-effect hooks */

    useEffect(() => {
        // to handle unique raw materials in the formula table.
        let updatedRawMaterials = [...rawMaterialList];

        // construct data specific for this component.
        const updatedTableData = items.map((item) => {
            // filter out used raw materials from the list
            updatedRawMaterials = updatedRawMaterials.filter((rawMaterial) => rawMaterial.refId !== item.rawMaterial);
            
            const rawMaterial = findItemInArray<RawMaterial>(rawMaterialList, 'refId', item.rawMaterial);
            return {
                ...item,
                unit: rawMaterial?.metricUnit.name ?? 'Unit',
                quantityError: '',
                rawMaterialError: '',
            };
        });

        setTableData(updatedTableData);
        setFilteredRawMaterials(updatedRawMaterials);
    }, [items, rawMaterialList]);

    // fetches raw materials if the data is not available in the store.
    useEffect(() => {
        const fetchRawMaterials = async () => {
            try {
                abortControllerRef.current = new AbortController();
                const response = await getMultipleRawMaterials({}, abortControllerRef.current.signal);

                // update the states
                const items = response.data?.items ?? [];
                if (response.isSuccess) {
                    dispatch(setRawMaterialListRedux(items));
                }
            } catch (error) {
                if (axios.isCancel(error)) {
                    return;
                }
                console.error(error);
            }
        };

        if (!rawMaterialList?.length) {
            fetchRawMaterials();
        }

        // abort the api on unmount.
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [dispatch, rawMaterialList]);

    return (
        <div className="flex flex-col gap-2">
            {tableData.length > 0 ? (
                <div className={`formula-container${isDisabled ? '-disabled' : ''}`}>
                    {tableData?.map((item, index) => {
                        const isEditingRow = editingRow === index;
                        const isLastItem = index === tableData.length - 1;

                        return (
                            <div key={`${id}_formula_item_${index}`} className="w-full flex flex-col">
                                <div
                                    className={`relative w-full h-8 flex items-center justify-between px-2 ${
                                        isEditingRow ? '' : 'hover:bg-app-primary hover:text-white'
                                    } ${isLastItem ? '' : 'app-table-bottom-border'}`}
                                >
                                    {/* show input components if the row is being edited, else simple text */}
                                    <div className="flex-grow h-full">
                                        {isEditingRow ? (
                                            <SearchableDropdown<RawMaterial>
                                                data={filteredRawMaterials}
                                                originalData={rawMaterialList}
                                                id={`${id}_raw_material`}
                                                name="rawMaterial"
                                                placeholder="Select raw material..."
                                                keyProperty="refId"
                                                displayProperty="name"
                                                value={item.rawMaterial ?? ''}
                                                handleValueChange={(rawMaterial) =>
                                                    handleRawMaterialChange(rawMaterial, index)
                                                }
                                                isTable
                                            />
                                        ) : (
                                            <span
                                                className={`w-full h-full flex items-center justify-start ${
                                                    isDisabled ? 'text-app-highlight' : ''
                                                }`}
                                            >
                                                {getRawMaterialName(item.rawMaterial ?? '')}
                                            </span>
                                        )}
                                    </div>

                                    <div
                                        className={`w-2/5 h-full flex items-center gap-2 ${
                                            isEditingRow ? 'border-l-2 border-app-highlight' : ''
                                        }`}
                                    >
                                        {isEditingRow ? (
                                            <input
                                                className="w-full h-full px-2 focus:outline-none"
                                                type="number"
                                                name="quantity"
                                                min={0}
                                                id={`${id}_quantity`}
                                                value={item.quantity ?? ''}
                                                onChange={(event) => handleQuantityChange(event, index)}
                                            />
                                        ) : (
                                            <span
                                                className={`w-full h-full flex items-center justify-end ${
                                                    isDisabled ? 'text-app-highlight' : ''
                                                }`}
                                            >
                                                {item.quantity ?? 'Quantity'}
                                            </span>
                                        )}

                                        <span className={`font-medium text-base ${isDisabled ? 'text-app-highlight' : ''}`}>
                                            {item.unit ?? 'Unit'}
                                        </span>

                                        {!isDisabled && (
                                            <div className="h-full flex items-center gap-2 ml-2 pl-2 border-l-2 border-app-highlight">
                                                {isEditingRow ? (
                                                    <button
                                                        className="focus:outline-none"
                                                        onClick={() => handleCancelOnClick(index)}
                                                    >
                                                        <X className={`app-table-icon${isDisabled ? '-disabled' : ''}`} />
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="focus:outline-none"
                                                        onClick={() => handleEditOnClick(index)}
                                                    >
                                                        <Pencil
                                                            className={`app-table-icon${isDisabled ? '-disabled' : ''}`}
                                                        />
                                                    </button>
                                                )}

                                                {isEditingRow ? (
                                                    <button
                                                        className="focus:outline-none"
                                                        onClick={() => handleSaveOnClick(index)}
                                                    >
                                                        <Save className={`app-table-icon${isDisabled ? '-disabled' : ''}`} />
                                                    </button>
                                                ) : (
                                                    <button className="focus:outline-none" onClick={() => removeItem(index)}>
                                                        <Trash
                                                            className={`app-table-icon${isDisabled ? '-disabled' : ''}`}
                                                        />
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {isEditingRow && (item.rawMaterialError || item.quantityError) && (
                                    <div className="w-full bg-red-800 text-white text-sm flex flex-col mb-1 px-2">
                                        {item.rawMaterialError && <span>Raw material: {item.rawMaterialError}</span>}
                                        {item.quantityError && <span>Quantity: {item.quantityError}</span>}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <span className="h-8 formula-container app-centered-container">No data</span>
            )}

            <div className="app-between-container">
                <div>{errorMessage && <span className="app-error-message ml-1">{errorMessage}</span>}</div>

                <button className={`mr-1 flex justify-end`} onClick={addRow} disabled={isDisabled || editingRow !== null}>
                    <Grid2x2Plus className={`app-table-icon${isDisabled || editingRow !== null ? '-disabled' : ''}`} />
                </button>
            </div>
        </div>
    );
});

export default Formula;
