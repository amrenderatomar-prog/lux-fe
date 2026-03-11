import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, DatePicker, ConfigProvider } from 'antd';
import { useDiscountMutation } from '../../pages/discountAndCodeManagement/feature/discountAndCodeManagementApi';
import { errorNotification, successNotification } from './notifications';
import moment from 'moment';

const labelClass = 'text-xs text-lightGray';

const DiscountCodeForm = ({ isModalOpen, handleCancel = () => { }, discountData }) => {
    const [form] = Form.useForm();
    const [discountApi, { isLoading: isDiscountAdding }] = useDiscountMutation();

    // 🔹 Watch the fields
    const discountType = Form.useWatch('discountType', form);
    const currencyType = Form.useWatch('currencyType', form);


    // 🔹 Load default currency from localStorage
    useEffect(() => {
        const storedCurrency = localStorage.getItem('selectedCurrency') || 'INR';
        form.setFieldsValue({ currencyType: storedCurrency.toUpperCase() });
    }, [form]);

    // updating form data
    useEffect(() => {
        if (discountData) {
            form.setFieldsValue({
                discountCode: discountData?.discountCode,
                discountType: discountData?.discountType,
                discountValue: discountData?.discountValue,
                status: discountData?.status,
                applicableTo: discountData?.applicableTo,
                redemptionCount: discountData?.redemptionCount,
                expiryDate: discountData?.expiryDate ? moment(discountData.expiryDate) : null,
                usageLimit: discountData?.usageLimit,
                id: discountData?.id,
                minimumOrderValue: discountData?.minimumOrderValue,
                maximumDiscountCap: discountData?.maximumDiscountCap,
                userRestrictions: discountData?.userRestrictions,
                currencyType: discountData?.currencyType || localStorage.getItem('selectedCurrency')?.toUpperCase(),
            });
        }
    }, [discountData, form]);

    const onFinish = async (values) => {
        try {
            const payload = {
                data: values,
                params: {
                    id: discountData?.id,
                },
            };
            const response = await discountApi(payload).unwrap();
            form.resetFields();
            handleCancel();
            successNotification(response?.message);
        } catch (err) {
            const errorMsg =
                err?.data?.message || // RTK Query structured error
                err?.message || // JavaScript error
                'Something went wrong';
            console.error('discount API error:', err);
            errorNotification(errorMsg);
        }
    };


    // 🔹 Map currency to symbol
    const getCurrencySymbol = (currency) => {
        switch (currency) {
            case 'USD': return '$';
            case 'INR': return '₹';
            default: return '';
        }
    };

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorBgContainer: '#ffffff',
                },
            }}
        >
            <Modal
                title={
                    <h2 className="text-base font-semibold text-primaryDark">
                        {discountData?.id ? 'Edit' : 'Create New'} Discount Code
                    </h2>
                }
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                centered
                className=" !mb-28"
                width={800}
            >
                <Form
                    form={form}
                    onFinish={onFinish}
                    layout="vertical"
                    requiredMark={false}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                        <Form.Item
                            label={<span className={labelClass}>Discount Code Name</span>}
                            name="discountCode"
                            rules={[
                                {
                                    required: true,
                                    message: 'Discount Code Name is required',
                                },
                            ]}
                        >
                            <Input
                                rootClassName="rounded-md h-[3.125rem]"
                                style={{
                                    backgroundColor: '#F7F8F8',
                                    color: '#1F2223',
                                    fontWeight: 500,
                                    border: 'none',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className={labelClass}>Discount Type</span>}
                            name="discountType"
                            rules={[
                                {
                                    required: true,
                                    message: 'Discount Type is required',
                                },
                            ]}
                        >
                            <Select
                                // defaultValue="Percentage"
                                className="custom-select"
                                popupClassName="custom-select-dropdown"
                                options={[
                                    {
                                        value: 'Percentage',
                                        label: 'Percentage',
                                    },
                                    {
                                        value: 'Fixed Amount',
                                        label: 'Fixed Amount',
                                    },
                                    {
                                        value: 'Free Shipping',
                                        label: 'Free Shipping',
                                    },
                                ]}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className={labelClass}>Currency</span>}
                            name="currencyType"
                            rules={[
                                {
                                    required: true,
                                    message: 'Currency is required',
                                },
                            ]}
                        >
                            <Select
                                className="custom-select"
                                popupClassName="custom-select-dropdown"
                                options={[
                                    { value: 'INR', label: '₹ (Rupees)' },
                                    { value: 'USD', label: '$ (Dollar)' },
                                ]}
                                placeholder="Select currency"
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className={labelClass}>Discount Value</span>}
                            name="discountValue"
                            rules={[
                                {
                                    required: true,
                                    message: 'Discount Value is required',
                                },
                            ]}
                        >
                            <Input
                                rootClassName="rounded-md h-[3.125rem]"
                                // prefix={discountType !== 'Percentage' ? getCurrencySymbol(currencyType) : ''}
                                suffix={discountType === 'Percentage' ? '%' : ''}
                                style={{
                                    backgroundColor: '#F7F8F8',
                                    color: '#1F2223',
                                    fontWeight: 500,
                                    border: 'none',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className={labelClass}>Applicable To</span>}
                            name="applicableTo"
                            rules={[
                                {
                                    required: true,
                                    message: 'Applicable field is required',
                                },
                            ]}
                        >
                            <Select
                                // defaultValue="Percentage"
                                className="custom-select"
                                popupClassName="custom-select-dropdown"
                                options={[
                                    {
                                        value: 'Shipping',
                                        label: 'Shipping',
                                    },
                                    {
                                        value: 'Membership',
                                        label: 'Membership',
                                    },
                                ]}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className={labelClass}>Minimum Order Value</span>}
                            name="minimumOrderValue"
                            rules={[
                                {
                                    required: true,
                                    message: 'Minimum Order Value is required',
                                },
                            ]}
                        >
                            <Input
                                rootClassName="rounded-md h-[3.125rem]"
                                prefix={getCurrencySymbol(currencyType)}

                                style={{
                                    backgroundColor: '#F7F8F8',
                                    color: '#1F2223',
                                    fontWeight: 500,
                                    border: 'none',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className={labelClass}>Maximum Discount Cap</span>}
                            name="maximumDiscountCap"
                            rules={[
                                {
                                    required: true,
                                    message: 'Maximum Discount Cap is required',
                                },
                            ]}
                        >
                            <Input
                                rootClassName="rounded-md h-[3.125rem]"
                                prefix={getCurrencySymbol(currencyType)}

                                style={{
                                    backgroundColor: '#F7F8F8',
                                    color: '#1F2223',
                                    fontWeight: 500,
                                    border: 'none',
                                }}
                            />
                        </Form.Item>





                        <Form.Item
                            label={<span className={labelClass}>Usage Limit</span>}
                            name="usageLimit"
                            rules={[
                                {
                                    required: true,
                                    message: 'Usage Limit is required',
                                },
                            ]}
                        >
                            <Input
                                rootClassName="rounded-md h-[3.125rem]"
                                style={{
                                    backgroundColor: '#F7F8F8',
                                    color: '#1F2223',
                                    fontWeight: 500,
                                    border: 'none',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className={labelClass}>User Restrictions</span>}
                            name="userRestrictions"
                            rules={[
                                {
                                    required: true,
                                    message: 'User Restriction is required',
                                },
                            ]}
                        >
                            <Select
                                // defaultValue="Percentage"
                                className="custom-select"
                                popupClassName="custom-select-dropdown"
                                options={[
                                    { value: 'None', label: 'None' },
                                    {
                                        value: 'New Users',
                                        label: 'New Users',
                                    },
                                    {
                                        value: 'Existing Users',
                                        label: 'Existing Users',
                                    },
                                ]}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className={labelClass}>Expiration Date</span>}
                            name="expiryDate"
                            rules={[
                                {
                                    required: true,
                                    message: 'Expiration Date is required',
                                },
                            ]}
                        >
                            <DatePicker
                                format="DD MMM, YYYY"
                                getPopupContainer={(triggerNode) =>
                                    triggerNode.closest('.datepicker-wrapper') || document.body
                                }
                                className="w-full h-[3.125rem] bg-[#F7F8F8] font-medium rounded-md border-none"
                                popupClassName="custom-datepicker-popup"

                            />
                        </Form.Item>
                    </div>

                    <div className="flex justify-end pt-6">
                        <button
                            disabled={isDiscountAdding}
                            type="submit"
                            className="bg-primaryDark text-white p-3 rounded-lg cursor-pointer text-sm"
                        >
                            Generate Code
                        </button>
                    </div>
                </Form>
            </Modal>
        </ConfigProvider>
    );
};

export default DiscountCodeForm;
