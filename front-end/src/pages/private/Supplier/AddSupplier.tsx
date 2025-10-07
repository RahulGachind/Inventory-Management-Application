import { ChangeEvent, forwardRef, useCallback, useMemo, useState } from 'react';
import { UpsertSupplierError, initialSupplierDetails, initialSupplierErrorDetails } from '.';
import Loader from '../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../components/shared/Buttons';
import { Input, TextArea } from '../../../components/shared/Inputs';
import { CommentBox } from '../../../components/shared/List';
import { AppModal, ModalRef } from '../../../components/shared/Modal';
import { useAppSelector } from '../../../hooks/appHooks';
import { SliceIdentifier } from '../../../redux/slices';
import { addSupplier } from '../../../services/supplierService';
import { filterComment } from '../../../utils/filterUtil';
import { mapErrorResponseToFormError } from '../../../utils/transformerUtil';
import { CustomComment } from '../../../utils/types/entityTypes/commentType';
import { UpsertSupplier } from '../../../utils/types/entityTypes/supplierTypes';
import { isFormInvalid } from '../../../utils/validation';
import { isValidEmail, isValidName, isValidPhoneNumber } from '../../../utils/validation/formatValidation';

interface AppSupplierProps {
    handleAddSuccess: () => void;
}

const AddSupplier = forwardRef<ModalRef, AppSupplierProps>(({ handleAddSuccess }, ref) => {
    /* states */

    const { isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [supplierDetails, setSupplierDetails] = useState<UpsertSupplier>(initialSupplierDetails);
    const [errorDetails, setErrorDetails] = useState<UpsertSupplierError>(initialSupplierErrorDetails);

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = event.target;
        setSupplierDetails((prevData) => ({ ...prevData, [name]: value }));
    }

    function updateComments(comment: CustomComment[]) {
        setSupplierDetails((prevData) => ({ ...prevData, comment }));
    }

    /* utility functions */

    const addToServer = useCallback(async () => {
        // construct supplier details.
        const supplier = { ...supplierDetails };

        // filter out empty comments
        supplier.comment = filterComment(supplier.comment);

        // hit the API
        const response = await addSupplier(supplier);

        // handle response
        if (response.isSuccess) {
            // close the modal
            typeof ref === 'object' && ref?.current?.closeModal();

            // get the list of suppliers again.
            handleAddSuccess();
        } else {
            // update error details from the server in the local.
            setErrorDetails((prev) => ({ ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertSupplierError) }));
        }
    }, [ref, supplierDetails, handleAddSuccess]);

    const validateForm = useCallback(() => {
        // validate necessary fields
        const validationDetails = { ...initialSupplierErrorDetails };
        validationDetails.name = isValidName(supplierDetails.name, true);
        validationDetails.email = isValidEmail(supplierDetails.email, false);
        validationDetails.phoneNumber = isValidPhoneNumber(supplierDetails.phoneNumber, false);

        // update local state
        setErrorDetails(validationDetails);

        // trigger add action only if all the fields are valid.
        !isFormInvalid(validationDetails) && addToServer();
    }, [addToServer, supplierDetails]);

    // resets all the fields and validation errors
    const resetFields = useCallback(() => {
        setSupplierDetails(initialSupplierDetails);
        setErrorDetails(initialSupplierErrorDetails);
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
        <AppModal ref={ref} title="Add Supplier" width={50} handleModalHide={resetFields} footer={footer}>
            <div className="grid grid-cols-4 gap-x-3">
                <div className="col-span-2">
                    <Input
                        id="add_supplier_name"
                        name="name"
                        label="Name"
                        type="text"
                        placeholder="Name must be minimum 3 and maximum 150 characters long. It must contain alphabets, numbers and underscore only"
                        value={supplierDetails.name ?? ''}
                        errorMessage={errorDetails.name.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                    />
                </div>
                <div className="col-span-2">
                    <Input
                        id="add_supplier_contact_person"
                        name="contactPerson"
                        label="Contact Person"
                        type="text"
                        value={supplierDetails.contactPerson ?? ''}
                        errorMessage={errorDetails.contactPerson.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>

                <div className="col-span-3">
                    <TextArea
                        id="add_supplier_description"
                        name="description"
                        label="Description"
                        value={supplierDetails.description ?? ''}
                        errorMessage={errorDetails.description.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>

                <div className="col-span-3">
                    <Input
                        id="add_supplier_address"
                        name="address"
                        type="text"
                        label="Address"
                        value={supplierDetails.address ?? ''}
                        errorMessage={errorDetails.address.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>
                <Input
                    id="add_supplier_postal_code"
                    name="postalCode"
                    type="number"
                    label="Postal code"
                    value={supplierDetails.postalCode ?? ''}
                    errorMessage={errorDetails.postalCode.message}
                    handleOnChange={handleInputValueChange}
                    attributes={{ min: '0' }}
                />

                <div className="col-span-2">
                    <Input
                        id="add_supplier_email"
                        name="email"
                        label="Email"
                        type="email"
                        value={supplierDetails.email ?? ''}
                        errorMessage={errorDetails.email.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>
                <div className="col-span-2">
                    <Input
                        id="add_supplier_phone_number"
                        name="phoneNumber"
                        label="Phone Number"
                        type="text"
                        value={supplierDetails.phoneNumber ?? ''}
                        errorMessage={errorDetails.phoneNumber.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>

                <div className="col-span-3 mb-3">
                    <CommentBox title="Comments" items={supplierDetails.comment ?? []} handleItemsChange={updateComments} />
                </div>
            </div>
        </AppModal>
    );
});

export default AddSupplier;
