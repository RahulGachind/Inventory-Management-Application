import { ChangeEvent, forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import { UpsertSupplierError, initialSupplierDetails, initialSupplierErrorDetails } from '.';
import Loader from '../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../components/shared/Buttons';
import { Input, TextArea } from '../../../components/shared/Inputs';
import { CommentBox } from '../../../components/shared/List';
import { AppModal, ModalRef } from '../../../components/shared/Modal';
import { useAppSelector } from '../../../hooks/appHooks';
import { SliceIdentifier } from '../../../redux/slices';
import { updateSupplier } from '../../../services/supplierService';
import { CommonTableColumns } from '../../../utils/constants/appConstants';
import { filterComment } from '../../../utils/filterUtil';
import { compareAndConstructChanges, isObjectNull, neglectKeys } from '../../../utils/objectUtil';
import { mapErrorResponseToFormError } from '../../../utils/transformerUtil';
import { CustomComment } from '../../../utils/types/entityTypes/commentType';
import { Supplier, UpsertSupplier } from '../../../utils/types/entityTypes/supplierTypes';
import { isFormInvalid } from '../../../utils/validation';
import { isValidEmail, isValidName, isValidPhoneNumber } from '../../../utils/validation/formatValidation';

interface ViewSupplierProps {
    initialDetails: Supplier;
    handleUpdateSuccess: () => void;
}

const ViewSupplier = forwardRef<ModalRef, ViewSupplierProps>(({ initialDetails, handleUpdateSuccess }, ref) => {
    /* states */

    const { isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [supplierDetails, setSupplierDetails] = useState<UpsertSupplier>(initialSupplierDetails);
    const [errorDetails, setErrorDetails] = useState<UpsertSupplierError>(initialSupplierErrorDetails);
    const [isEditMode, setIsEditMode] = useState(false);

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = event.target;
        setSupplierDetails((prevData) => ({ ...prevData, [name]: value }));
    }

    function updateComments(comment: CustomComment[]) {
        setSupplierDetails((prevData) => ({ ...prevData, comment }));
    }

    /* utility functions */

    const updateInServer = useCallback(async () => {
        // construct supplier details.
        const supplier = { ...supplierDetails };

        // filter out empty comments
        supplier.comment = filterComment(supplier.comment);

        // construct changes
        const changes = compareAndConstructChanges<UpsertSupplier>(initialDetails, supplier);

        // if there are no changes, close the modal else hit the API
        if (isObjectNull(changes)) {
            typeof ref === 'object' && ref?.current?.closeModal();
        } else {
            const response = await updateSupplier({ ...changes, refId: initialDetails.refId });

            // handle response
            if (response.isSuccess) {
                // close the modal
                typeof ref === 'object' && ref?.current?.closeModal();

                // get the list of suppliers again.
                handleUpdateSuccess();
            } else {
                // update error details from the server in the local.
                setErrorDetails((prev) => ({
                    ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertSupplierError),
                }));
            }
        }
    }, [supplierDetails, initialDetails, ref, handleUpdateSuccess]);

    const validateForm = useCallback(() => {
        // validate necessary fields
        const validationDetails = { ...initialSupplierErrorDetails };
        validationDetails.name = isValidName(supplierDetails.name, true);
        validationDetails.email = isValidEmail(supplierDetails.email, false);
        validationDetails.phoneNumber = isValidPhoneNumber(supplierDetails.phoneNumber, false);

        // update local state
        setErrorDetails(validationDetails);

        // trigger update action only if all the fields are valid.
        !isFormInvalid(validationDetails) && updateInServer();
    }, [updateInServer, supplierDetails]);

    // resets all the fields and validation errors to its initial values
    const resetFields = useCallback(() => {
        setSupplierDetails(
            neglectKeys((initialDetails as Record<string, unknown>) || {}, [
                'refId',
                CommonTableColumns.CREATED_DATE,
            ]) as UpsertSupplier,
        );
        setErrorDetails(initialSupplierErrorDetails);
        setIsEditMode(false);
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
        <AppModal ref={ref} title="View Supplier" width={60} handleModalHide={resetFields} footer={footer}>
            <div className="grid grid-cols-4 gap-x-3">
                <div className="col-span-2">
                    <Input
                        id="view_supplier_name"
                        name="name"
                        label="Name"
                        type="text"
                        placeholder="Name must be minimum 3 and maximum 150 characters long. It must contain alphabets, numbers and underscore only"
                        value={supplierDetails.name ?? ''}
                        errorMessage={errorDetails.name.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                        isDisabled={!isEditMode}
                    />
                </div>
                <div className="col-span-2">
                    <Input
                        id="view_supplier_contact_person"
                        name="contactPerson"
                        label="Contact Person"
                        type="text"
                        value={supplierDetails.contactPerson ?? ''}
                        errorMessage={errorDetails.contactPerson.message}
                        handleOnChange={handleInputValueChange}
                        isDisabled={!isEditMode}
                    />
                </div>

                <div className="col-span-full">
                    <TextArea
                        id="view_supplier_description"
                        name="description"
                        label="Description"
                        value={supplierDetails.description ?? ''}
                        errorMessage={errorDetails.description.message}
                        handleOnChange={handleInputValueChange}
                        isDisabled={!isEditMode}
                    />
                </div>

                <div className="col-span-3">
                    <Input
                        id="view_supplier_address"
                        name="address"
                        type="text"
                        label="Address"
                        value={supplierDetails.address ?? ''}
                        errorMessage={errorDetails.address.message}
                        handleOnChange={handleInputValueChange}
                        isDisabled={!isEditMode}
                    />
                </div>
                <Input
                    id="view_supplier_postal_code"
                    name="postalCode"
                    type="number"
                    label="Postal code"
                    value={supplierDetails.postalCode ?? ''}
                    errorMessage={errorDetails.postalCode.message}
                    handleOnChange={handleInputValueChange}
                    attributes={{ min: '0' }}
                    isDisabled={!isEditMode}
                />

                <div className="col-span-2">
                    <Input
                        id="view_supplier_email"
                        name="email"
                        label="Email"
                        type="email"
                        value={supplierDetails.email ?? ''}
                        errorMessage={errorDetails.email.message}
                        handleOnChange={handleInputValueChange}
                        isDisabled={!isEditMode}
                    />
                </div>
                <div className="col-span-2">
                    <Input
                        id="view_supplier_phone_number"
                        name="phoneNumber"
                        label="Phone Number"
                        type="text"
                        value={supplierDetails.phoneNumber ?? ''}
                        errorMessage={errorDetails.phoneNumber.message}
                        handleOnChange={handleInputValueChange}
                        isDisabled={!isEditMode}
                    />
                </div>

                <div className="col-span-3 mb-3">
                    <CommentBox
                        title="Comments"
                        items={supplierDetails.comment ?? []}
                        handleItemsChange={updateComments}
                        isDisabled={!isEditMode}
                    />
                </div>
            </div>
        </AppModal>
    );
});

export default ViewSupplier;
