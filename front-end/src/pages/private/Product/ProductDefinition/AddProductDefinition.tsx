import { ChangeEvent, useState } from 'react';
import { UpsertFormulaItem } from '../../../../utils/types/entityTypes/formulaType';
import Formula from '../../../../components/Formula/Formula';
import { Input, TextArea } from '../../../../components/shared/Inputs';
import { UpsertProductDefinition } from '../../../../utils/types/entityTypes/productDefType';
import { UpsertProductDefError, initialProductDefDetails, initialProductDefErrorDetails } from '.';
import SearchableDropdown from '../../../../components/shared/Inputs/SearchableDropdown';
import { ProductCategory } from '../../../../utils/constants/typeConstants';
import { ProductCategoryType } from '../../../../utils/types/commonTypes';
import { CustomComment } from '../../../../utils/types/entityTypes/commentType';
import { CommentBox } from '../../../../components/shared/List';
import { Package } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { ProductDefRoutes } from '../../../../utils/constants/routeConstants';
import { useNavigate } from 'react-router-dom';
import { isNotEmpty, isValidName, isValidSelection } from '../../../../utils/validation/formatValidation';
import { isFormInvalid } from '../../../../utils/validation';
import { filterComment } from '../../../../utils/filterUtil';
import { addProductDefinition } from '../../../../services/productDefService';
import { mapErrorResponseToFormError } from '../../../../utils/transformerUtil';
import Loader from '../../../../components/Loader/Loader';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';

const AddProductDefinition = () => {
    /* constants */

    const navigate = useNavigate();

    /* states */
    const { isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [productDefDetails, setProductDefDetails] = useState<UpsertProductDefinition>({ ...initialProductDefDetails });
    const [errorDetails, setErrorDetails] = useState<UpsertProductDefError>({ ...initialProductDefErrorDetails });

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
        !isFormInvalid(validationDetails) && addToServer();
    }

    function handleCancelOnClick() {
        // navigate to product definition home page.
        navigate(ProductDefRoutes.HOME);

        // reset all details
        setProductDefDetails({ ...initialProductDefDetails });
        setErrorDetails({ ...initialProductDefErrorDetails });
    }

    /* utility functions */

    async function addToServer() {
        const productDef = { ...productDefDetails };

        // filter out empty comments
        productDef.comment = filterComment(productDef.comment);

        // hit the API
        const response = await addProductDefinition(productDef);

        // handle response
        if (response.isSuccess) {
            navigate(ProductDefRoutes.HOME);
        } else {
            // update error details from the server in the local.
            setErrorDetails((prev) => ({
                ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertProductDefError),
            }));
        }
    }

    return (
        <div className="page-container">
            <div className="app-title-container">
                <Package className="app-title-icon" />
                <span className="app-title">New Product Definition</span>
            </div>

            <div className="upsert-page-container">
                <div className="grid grid-cols-2 gap-x-3">
                    <>
                        <Input
                            id="add_product_definition_name"
                            type="text"
                            name="name"
                            label="Name"
                            value={productDefDetails.name ?? ''}
                            errorMessage={errorDetails.name.message}
                            handleOnChange={handleInputValueChange}
                            isRequired
                        />
                        <SearchableDropdown<ProductCategoryType>
                            id="add_product_definition_category"
                            label="Category"
                            name="category"
                            placeholder="Select any category from the list"
                            value={productDefDetails.category ?? ''}
                            data={Object.values(ProductCategory)}
                            handleValueChange={updateCategory}
                            errorMessage={errorDetails.category.message}
                            isRequired
                        />
                    </>

                    <div className="col-span-2">
                        <TextArea
                            id="add_product_definition_description"
                            name="description"
                            label="Description"
                            value={productDefDetails.description ?? ''}
                            errorMessage={errorDetails.description.message}
                            handleOnChange={handleInputValueChange}
                        />
                    </div>

                    <Input
                        id="add_product_definition_formula_prefix"
                        type="text"
                        name="formulaPrefix"
                        label="Prefix"
                        value={productDefDetails.formulaPrefix ?? ''}
                        errorMessage={errorDetails.formulaPrefix.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>

                <div className="mb-4">
                    <span className="app-label">Formula</span>
                    <Formula
                        id="add_product_definition_formula"
                        items={productDefDetails.formulaItems ?? []}
                        handleFormulaChange={updateFormula}
                        errorMessage={errorDetails.formulaItems.message}
                    />
                </div>

                <CommentBox title="Comments" items={productDefDetails.comment ?? []} handleItemsChange={updateComments} />
            </div>

            <hr className="app-divider mt-6" />

            <div className="app-end-container gap-2 mt-2">
                <SecondaryButton handleOnClick={handleCancelOnClick} isDisabled={isLoading}>
                    Cancel
                </SecondaryButton>

                <PrimaryButton handleOnClick={validate} isDisabled={isLoading}>
                    {isLoading ? <Loader additionalCss="text-xs" message="Adding..." /> : <span>Add</span>}
                </PrimaryButton>
            </div>
        </div>
    );
};

export default AddProductDefinition;
