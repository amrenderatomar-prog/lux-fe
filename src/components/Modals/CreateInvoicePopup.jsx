import { Form, Input, Modal, Select, DatePicker } from 'antd';
import { Button } from '../common/Button/Button';
import { useEffect, useMemo, useState } from 'react';
import { useGetAllUsersForDropdownQuery } from '../../pages/userManagement/feature/userManagementApi';
import {
    useGetCombineParcelListQuery,
    useGetParcelManagementQuery,
} from '../../pages/parcelManagement/feature/parcelApi';
import UserSelectWithInfiniteScroll from '../UserSelectWithInfiniteScroll';

import { formatAddressToString } from '../../services/helper';

const CreateInvoicePopup = ({ isModalOpen, handleOk, handleCancel, isLoading }) => {
    const [form] = Form.useForm();

    const onFinish = (values) => {
        handleOk(values); // Send form data to parent
        form.resetFields();
    };
    const invoiceOptions = ['Clearance Charges', 'Shipping charges', 'Assisted purchase', 'Others'];
    const [selectedUser, setSelectedUser] = useState(null);

    const defaultAddress = selectedUser?.addresses?.find((a) => a.isdefault);

    const shippingValue = useMemo(() => formatAddressToString(defaultAddress), [defaultAddress]);
    const billingValue = useMemo(() => formatAddressToString(defaultAddress), [defaultAddress]);

    const isShippingLocked = Boolean(shippingValue);
    const isBillingLocked = Boolean(billingValue);

    const currentCurrency = localStorage.getItem('selectedCurrency');

    useEffect(() => {
        // reset then set fresh values whenever user changes
        form.resetFields(['shippingAddress', 'billingAddress']);
        form.setFieldsValue({
            shippingAddress: shippingValue || '',
            billingAddress: billingValue || '',
        });
    }, [selectedUser, shippingValue, billingValue, form]);

    console.log(selectedUser, 'Selected USer');
    const { data: parcelsOfSelectedUsers, isLoading: isSelectedUserParcelsLoading } =
        useGetParcelManagementQuery(
            {
                page: 1,
                limit: 10,
                filters: selectedUser && { userId: selectedUser.id },
            },
            { skip: !selectedUser },
        );
    const { data: combinedParcelsOfSelectedUser } = useGetCombineParcelListQuery(
        {
            page: 1,
            limit: 10,
            ...(selectedUser && { userId: selectedUser.id }),
        },
        { skip: !selectedUser },
    );

    function getParcelData() {
        let parcelData = [];
        parcelsOfSelectedUsers?.data?.parcels?.forEach((p) => {
            if (p.status !== 'At Warehouse') return;
            const parcel = {
                id: p.id,
                parcelId: p.parcelId,
                status: p.status,
            };
            parcelData.push(parcel);
        });
        combinedParcelsOfSelectedUser?.data?.data.forEach((p) => {
            if (p.shipmentStatus !== 'pending') return;
            const parcel = {
                id: p.id,
                combinedParcelId: p.combinedParcelId,
                shipmentStatus: p.shipmentStatus,
            };
            parcelData.push(parcel);
        });
        return parcelData;
    }

    const validInvoiceCategories = [
        { value: 'CLEARANCE_CHARGES', label: 'Clearance Charges' },
        { value: 'SHIPPING_CHARGES', label: 'Shipping Charges' },
        { value: 'ASSISTED_PURCHASE', label: 'Assisted Purchase' },
        { value: 'STORAGE_FEES', label: 'Storage Fees' },
        { value: 'HANDLING_FEES', label: 'Handling Fees' },
        { value: 'TAX', label: 'Tax' },
        { value: 'DISCOUNT', label: 'Discount' },
        { value: 'OTHER', label: 'Other' },
    ];

    const labelClass = 'text-sm text-lightGray block mb-1';
    const inputReadOnlyClass = 'rounded-md h-[3.125rem] !bg-[#F7F8F8] !font-medium !border-none';

    //INFO: commenting this after implementing infinite scroll
    //since below function is not parctical, cause it fethces 10000 records at once
    // Use debounced value in the query
    // const {
    //     data: userDropdownData,
    //     isLoading: isUserDropdownLoading,
    //     isError: isUserDropdownError,
    // } = useGetAllUsersForDropdownQuery();
    const [allUsers, setAllUsers] = useState([]);
    return (
        <Modal
            title="Create New Invoice"
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            centered
            className="antModal-invoice"
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                className="text-b2 max-md:text-m2 flex flex-col gap-5"
                initialValues={{ orderType: 'OTHERS' }}
            >
                <div className="p-6 space-y-6">
                    {/* Invoice Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Form.Item
                            label={<span className={labelClass}>Invoice ID (Auto-Generated)</span>}
                            name="invoiceId"
                            initialValue="INV-1001"
                        >
                            <Input
                                disabled
                                className={inputReadOnlyClass}
                            />
                        </Form.Item>
                        <Form.Item
                            label={
                                <span className={labelClass}>Invoice Date (Auto-Generated)</span>
                            }
                            name="invoiceDate"
                            initialValue="28 Mar, 2025"
                        >
                            <Input
                                disabled
                                className={inputReadOnlyClass}
                            />
                        </Form.Item>
                    </div>

                    {/* User & Order Information */}
                    <section>
                        <h3 className="text-sm font-semibold text-primaryDark mb-4">
                            User & Order Information
                        </h3>
                        <div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <Form.Item
                                    label={<span className={labelClass}>User ID</span>}
                                    name="userId"
                                    rules={[
                                        {
                                            required: true,
                                            message: 'User ID is required',
                                        },
                                    ]}
                                >
                                    {/* <Select
                                        showSearch
                                        placeholder="Select User ID"
                                        className="custom-select"
                                        popupClassName="custom-select-dropdown"
                                        loading={isUserDropdownLoading}
                                        options={userDropdownData?.data?.users?.map((item) => ({
                                            value: item?.id,
                                            label: `U-${item?.id} - ${item?.fullName ?? ''}`,
                                        }))}
                                        onChange={(value) => {
                                            const user = userDropdownData?.data?.users?.find(
                                                (u) => u.id === value,
                                            );
                                            setSelectedUser(user || null);
                                        }}
                                    /> */}
                                    <UserSelectWithInfiniteScroll
                                        value={form.getFieldValue('userId')}
                                        onChange={(id) => {
                                            form.setFieldValue({ userId: id });
                                            const user = allUsers.find((user) => user.id === id);
                                            setSelectedUser(user || null);
                                        }}
                                        sendAllUsersToParent={setAllUsers}
                                        className="custom-select"
                                        popupClassName="custom-select-dropdown"
                                        placeholder="Select User ID"
                                        showSearch
                                        filterOption={false}
                                    />
                                </Form.Item>

                                <Form.Item
                                    label={
                                        <span className={labelClass}>
                                            User Name (Auto Generated)
                                        </span>
                                    }
                                >
                                    <Input
                                        disabled
                                        value={selectedUser ? selectedUser?.fullName || 'NA' : ''}
                                        className={inputReadOnlyClass}
                                    />
                                </Form.Item>

                                <Form.Item
                                    label={
                                        <span className={labelClass}>Email (Auto Generated)</span>
                                    }
                                >
                                    <Input
                                        disabled
                                        value={selectedUser ? selectedUser?.email || 'NA' : ''}
                                        className={inputReadOnlyClass}
                                    />
                                </Form.Item>

                                <Form.Item
                                    label={
                                        <span className={labelClass}>
                                            Phone Number(Auto Generated)
                                        </span>
                                    }
                                >
                                    <Input
                                        disabled
                                        value={
                                            selectedUser ? selectedUser?.phoneNumber || 'NA' : ''
                                        }
                                        className={inputReadOnlyClass}
                                        placeholder="Auto Generated"
                                    />
                                </Form.Item>

                                <Form.Item
                                    label={<span className={labelClass}>Shipping Address</span>}
                                    name="shippingAddress"
                                    rules={[
                                        {
                                            required: !isShippingLocked,
                                            message: 'Shipping Address is required',
                                        },
                                    ]}
                                >
                                    <Input
                                        placeholder="Shipping Address"
                                        className={inputReadOnlyClass}
                                        disabled={isShippingLocked}
                                    />
                                </Form.Item>

                                {/* Billing */}
                                <Form.Item
                                    label={<span className={labelClass}>Billing Address</span>}
                                    name="billingAddress"
                                    rules={[
                                        {
                                            required: !isBillingLocked,
                                            message: 'Billing Address is required',
                                        },
                                    ]}
                                >
                                    <Input
                                        placeholder="Billing Address"
                                        className={inputReadOnlyClass}
                                        disabled={isBillingLocked}
                                    />
                                </Form.Item>
                            </div>
                        </div>
                    </section>

                    {/* Invoice Details */}
                    <div>
                        <h3 className="text-sm font-semibold text-primaryDark mb-4">
                            Invoice Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Invoice Type */}
                            <Form.Item
                                label="Invoice Type"
                                name="invoiceCategory"
                                rules={[
                                    {
                                        required: true,
                                        message: 'Please select or enter invoice type',
                                    },
                                ]}
                            >
                                <Select
                                    showSearch
                                    className="custom-select w-full"
                                    popupClassName="custom-select-dropdown"
                                    dropdownStyle={{ zIndex: 9999 }}
                                    size="large"
                                    placeholder="Select or type invoice type"
                                    filterOption={false}
                                >
                                    {validInvoiceCategories.map((cat) => (
                                        <Select.Option
                                            key={cat.value}
                                            value={cat.value}
                                        >
                                            {cat.label}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>

                            {/* Linked Order ID */}
                            <Form.Item
                                label="Linked Parcel ID"
                                name="parcelId"
                            >
                                <Select
                                    showSearch
                                    placeholder="Select Parcel Id"
                                    className="custom-select"
                                    popupClassName="custom-select-dropdown"
                                    loading={isSelectedUserParcelsLoading}
                                    options={getParcelData().map((parcel) => ({
                                        value: parcel.id,
                                        label: parcel.combinedParcelId
                                            ? `combined-${parcel.combinedParcelId}`
                                            : `standalone-${parcel.parcelId}`,
                                        // Add the full parcel object for lookup in onChange
                                        parcel,
                                    }))}
                                    disabled={!selectedUser}
                                    onChange={(value, option) => {
                                        const orderType = option?.parcel?.combinedParcelId
                                            ? 'COMBINED'
                                            : 'PARCEL';
                                        // Set orderType in the form
                                        form.setFieldsValue({ orderType });
                                    }}
                                />
                            </Form.Item>
                            <Form.Item
                                name="orderType"
                                style={{ display: 'none' }}
                            >
                                <Input />
                            </Form.Item>

                            {/* Due Date */}
                            <Form.Item
                                label="Due Date"
                                name="dueDate"
                            >
                                <DatePicker
                                    className={inputReadOnlyClass}
                                    style={{ width: '100%' }}
                                    format="DD MMM, YYYY"
                                    placeholder="Select due date"
                                />
                            </Form.Item>
                        </div>
                    </div>

                    {/* Add More Package Button */}
                    <div>
                        <button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-gray-600"
                        >
                            {/* <Plus className="h-4 w-4 mr-2" /> Add More Package */}
                        </button>
                    </div>

                    {/* Payment & Processing Details */}
                    <div>
                        <h3 className="text-sm font-semibold text-primaryDark mb-4">
                            Payment & Processing Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                {/* <label className="text-sm text-lightGray block mb-1">
                                    Payment Method
                                </label> */}
                                <Form.Item
                                    name="paymentMethod"
                                    label="Payment Method"
                                    rules={[
                                        {
                                            required: true,
                                            message: 'Please select a payment method',
                                        },
                                    ]}
                                >
                                    <Select className="custom-select w-full">
                                        <Select.Option value="All">All</Select.Option>
                                        <Select.Option value="Credit Card">
                                            Credit Card
                                        </Select.Option>
                                        <Select.Option value="PayPal">PayPal</Select.Option>
                                        <Select.Option value="Bank Transfer">
                                            Bank Transfer
                                        </Select.Option>
                                    </Select>
                                </Form.Item>
                            </div>

                            <div>
                                <Form.Item
                                    name="totalAmount"
                                    label="Total Amount"
                                    rules={[
                                        {
                                            required: true,
                                            message: 'Please enter the total amount',
                                        },
                                    ]}
                                >
                                    <Input
                                        // defaultValue={`$${calculateTotalAmount()}`}
                                        type="number"
                                        className={inputReadOnlyClass}
                                        prefix={currentCurrency === 'usd' ? '$' : '₹'}
                                    />
                                </Form.Item>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end border-t-[1px] border-stroke pt-6">
                    {/* <button
                        htmlType="submit"
                        type="primary"
                        className="cursor-pointer border-[1px] border-stroke rounded-lg flex gap-1 p-3 text-white bg-primaryDark"
                    >
                        Create & Send Invoice
                    </button> */}
                    <Button
                        disabled={isLoading}
                        buttonType="submit"
                        onClick={() => form.submit()}
                    >
                        {isLoading ? 'Creating Invoice...' : 'Create & Send Invoice'}
                    </Button>
                </div>
            </Form>
        </Modal>
    );
};

export default CreateInvoicePopup;
