import { Package } from 'lucide-react';
import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { UpsertProductDefError, initialProductDefDetails, initialProductDefErrorDetails } from '.';
import Formula from '../../../../components/Formula/Formula';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { Input, TextArea } from '../../../../components/shared/Inputs';
import SearchableDropdown from '../../../../components/shared/Inputs/SearchableDropdown';
import { CommentBox } from '../../../../components/shared/List';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { createFormula } from '../../../../services/formulaService';
import { getIndividualProductDefinition, updateProductDefinition } from '../../../../services/productDefService';
import { showUnexpectedErrorMessage } from '../../../../utils/apiUtil';
import { UrlParams } from '../../../../utils/constants/routeConstants';
import { ProductCategory } from '../../../../utils/constants/typeConstants';
import { filterComment } from '../../../../utils/filterUtil';
import { compareAndConstructChanges, isObjectNull, neglectKeys } from '../../../../utils/objectUtil';
import { ProductCategoryType } from '../../../../utils/types/commonTypes';
import { CustomComment } from '../../../../utils/types/entityTypes/commentType';
import { UpsertFormulaItem } from '../../../../utils/types/entityTypes/formulaType';
import { ProductDefinition, UpsertProductDefinition } from '../../../../utils/types/entityTypes/productDefType';
import { isFormInvalid } from '../../../../utils/validation';
import { isNotEmpty, isValidName, isValidSelection } from '../../../../utils/validation/formatValidation';

const ViewProductDefinition = () => {
    /* constants */

    const { [UrlParams.PRODUCT_DEFINITION_ID]: productDefID } = useParams();
    const abortControllerRef = useRef<AbortController | null>(null);

    /* states */
    const { isLoading, fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [productDefDetails, setProductDefDetails] = useState<UpsertProductDefinition>({ ...initialProductDefDetails });
    const [errorDetails, setErrorDetails] = useState<UpsertProductDefError>({ ...initialProductDefErrorDetails });
    const [isEditMode, setIsEditMode] = useState(false);
    const [initialDetails, setInitialDetails] = useState<ProductDefinition>({} as ProductDefinition);

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = event.target;
        setProductDefDetails((prevData) => ({ ...prevData, [name]: value }));
    }

    function updateCategory(category: ProductCategoryType) {
        setProductDefDetails((prevData) => ({ ...prevData, category }));
    }

    function updateFormula(updatedFormula: UpsertFormulaItem[]) {
        setProductDefDetails((prev) => ({ ...prev, formulaItems: updatedFormula }));
    }

    function updateComments(comment: CustomComment[]) {
        setProductDefDetails((prevData) => ({ ...prevData, comment }));
    }

    function validate() {
        // validate necessary fields
        const validationDetails = { ...initialProductDefErrorDetails };
        validationDetails.name = isValidName(productDefDetails.name, true);
        validationDetails.category = isValidSelection<string>(
            Object.values(ProductCategory),
            undefined,
            productDefDetails.category,
            true,
            'Category',
        );
        validationDetails.formulaItems = isNotEmpty(productDefDetails.formulaItems, 'Formula');

        // update local state
        setErrorDetails(validationDetails);

        // trigger add action only if all the fields are valid.
        !isFormInvalid(validationDetails) && updateInServer();
    }

    function handleCancelOnClick() {
        setIsEditMode(false);

        // reset all details
        setToInitialDetails();
    }

    /* utility functions */

    async function updateInServer() {
        // construct product definition details.
        const productDefinition = { ...productDefDetails };

        // filter out empty comments
        productDefinition.comment = filterComment(productDefinition.comment);

        // construct changes
        const changes = compareAndConstructChanges<UpsertProductDefinition>(
            neglectKeys<ProductDefinition>(initialDetails, ['formula']) as UpsertProductDefinition,
            productDefinition,
            'formulaItems',
            'formulaPrefix',
        );

        // validate changes
        const isProductDefUnchanged = isObjectNull(changes);

        // validate formula changes
        const initialFormula = initialDetails.formula.map((formulaItem) => ({
            quantity: formulaItem.quantity,
            rawMaterial: formulaItem.rawMaterial.refId,
        }));
        const isFormulaUnchanged = JSON.stringify(initialFormula) === JSON.stringify(productDefDetails.formulaItems);

        // if none of the fields has changed do nothing.
        if (isProductDefUnchanged && isFormulaUnchanged) {
            setIsEditMode(false);
        }

        // if both basic product details and formula details has been changed, handle two APIs
        else if (!isProductDefUnchanged && !isFormulaUnchanged) {
            try {
                const [productDefResponse, formulaResponse] = await Promise.all([
                    updateProductDefinition({ ...changes, refId: initialDetails.refId }),
                    createFormula({
                        productDefinitionId: initialDetails.refId,
                        formulaItems: productDefDetails.formulaItems,
                        formulaPrefix: productDefDetails.formulaPrefix,
                    }),
                ]);

                productDefResponse.isSuccess && formulaResponse.isSuccess && handleApiSuccess();
            } catch (error) {
                showUnexpectedErrorMessage();
            }
        }

        // hit create formula API.
        else if (!isFormulaUnchanged) {
            const response = await createFormula({
                productDefinitionId: initialDetails.refId,
                formulaItems: productDefDetails.formulaItems,
                formulaPrefix: productDefDetails.formulaPrefix,
            });

            response.isSuccess && handleApiSuccess();
        }

        // hit update product definition API.
        else if (!isProductDefUnchanged) {
            const response = await updateProductDefinition({ ...changes, refId: initialDetails.refId });
            response.isSuccess && handleApiSuccess();
        }
    }

    // get the product definition from the server.
    const getProductDefinition = useCallback(async () => {
        if (productDefID) {
            abortControllerRef.current = new AbortController();
            const signal = abortControllerRef.current.signal;

            const response = await getIndividualProductDefinition({ refId: productDefID }, signal);

            if (response.isSuccess) {
                setInitialDetails(response.data!);
            }
        }
    }, [productDefID]);

    // sets the product definition details to its initial details
    const setToInitialDetails = useCallback(() => {
        if (!isObjectNull(initialDetails)) {
            setProductDefDetails({
                name: initialDetails.name,
                category: initialDetails.category,
                comment: initialDetails.comment,
                formulaPrefix: initialDetails.formula[0]?.formulaCode.split('_')[0] ?? '',
                formulaItems: initialDetails.formula.map((formulaItem) => ({
                    quantity: formulaItem.quantity,
                    rawMaterial: formulaItem.rawMaterial.refId,
                })),
                description: initialDetails.description,
            });
        }
        setErrorDetails({ ...initialProductDefErrorDetails });
    }, [initialDetails]);

    // revert edit mode and gets product details again.
    function handleApiSuccess() {
        setIsEditMode(false);
        getProductDefinition();
    }

    /* use-effect hooks */

    useEffect(() => {
        getProductDefinition();

        // abort the api on unmount.
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [getProductDefinition]);

    useEffect(() => {
        setToInitialDetails();
    }, [setToInitialDetails]);

    return (
        <>
            {fetchLoading ? (
                <div className="mt-2 app-centered-container">
                    <Loader />
                </div>
            ) : (
                <div className="page-container">
                    <div className="app-between-container">
                        <div className="app-title-container">
                            <Package className="app-title-icon" />
                            <span className="app-title">View Product Definition</span>
                        </div>

                        {isEditMode ? (
                            <div></div>
                        ) : (
                            <PrimaryButton handleOnClick={() => setIsEditMode(true)}>Edit</PrimaryButton>
                        )}
                    </div>

                    <div className="upsert-page-container">
                        <div className="grid grid-cols-2 gap-x-3">
                            <>
                                <Input
                                    id="view_product_definition_name"
                                    type="text"
                                    name="name"
                                    label="Name"
                                    value={productDefDetails.name ?? ''}
                                    errorMessage={errorDetails.name.message}
                                    handleOnChange={handleInputValueChange}
                                    isRequired
                                    isDisabled={!isEditMode}
                                />
                                <SearchableDropdown<ProductCategoryType>
                                    id="view_product_definition_category"
                                    label="Category"
                                    name="category"
                                    placeholder="Select any category from the list"
                                    value={productDefDetails.category ?? ''}
                                    data={Object.values(ProductCategory)}
                                    handleValueChange={updateCategory}
                                    errorMessage={errorDetails.category.message}
                                    isRequired
                                    isDisabled={!isEditMode}
                                />
                            </>

                            <div className="col-span-2">
                                <TextArea
                                    id="view_product_definition_description"
                                    name="description"
                                    label="Description"
                                    value={productDefDetails.description ?? ''}
                                    errorMessage={errorDetails.description.message}
                                    handleOnChange={handleInputValueChange}
                                    isDisabled={!isEditMode}
                                />

                                <Input
                                    id="view_product_definition_formula_prefix"
                                    type="text"
                                    name="formulaPrefix"
                                    label="Prefix"
                                    value={productDefDetails.formulaPrefix ?? ''}
                                    errorMessage={errorDetails.formulaPrefix.message}
                                    handleOnChange={handleInputValueChange}
                                    isDisabled
                                />
                            </div>
                        </div>

                        <div className="mb-4">
                            <span className="app-label">Formula</span>
                            <Formula
                                id="view_product_definition_formula"
                                items={productDefDetails.formulaItems ?? []}
                                handleFormulaChange={updateFormula}
                                errorMessage={errorDetails.formulaItems.message}
                                isDisabled={!isEditMode}
                            />
                        </div>

                        <CommentBox
                            title="Comments"
                            items={productDefDetails.comment ?? []}
                            handleItemsChange={updateComments}
                            isDisabled={!isEditMode}
                        />
                    </div>

                    {isEditMode && (
                        <>
                            <hr className="app-divider mt-6" />

                            <div className="app-end-container gap-2 mt-2">
                                <SecondaryButton handleOnClick={handleCancelOnClick} isDisabled={isLoading}>
                                    Cancel
                                </SecondaryButton>

                                <PrimaryButton handleOnClick={validate} isDisabled={isLoading}>
                                    {isLoading ? <Loader additionalCss="text-xs" message="Adding..." /> : <span>Add</span>}
                                </PrimaryButton>
                            </div>
                        </>
                    )}
                </div>
            )}
        </>
    );
};

export default ViewProductDefinition;
