import { Modal, Input, Select, Form } from 'antd';
import {
    useGetAllCountriesQuery,
    useGetCitiesQuery,
    useGetStatesQuery,
} from '../../services/countriesAPI/countriesApi';
import { useEffect, useState } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import { useAddAddressMutation } from '../../pages/usersPage/feature/userApi';
import { errorNotification, successNotification } from './notifications';
import { Button } from '../common';
const { Option } = Select;
import CustomSelect from '../common/CustomSelect/CustomSelect';

const ShippingAddressModal = ({ isModalOpen, handleCancel, addressData, addressType }) => {
    const [form] = Form.useForm();
    const labelClass = 'text-xs text-lightGray';
    const inputClass =
        'text-base text-primaryDark font-medium !bg-bg !border-none !p-4 !outline-none';
    const [selectedCountry, setSelectedCountry] = useState(addressData?.country || null);
    const [selectedState, setSelectedState] = useState(addressData?.state || null);
    const [addAddress, { isLoading: isAddressAdding }] = useAddAddressMutation();
    const [isFormValid, setIsFormValid] = useState(false);

    const { data: countriesList } = useGetAllCountriesQuery();
    const { data: statesList } = useGetStatesQuery(selectedCountry, { skip: !selectedCountry });
    const { data: citiesList } = useGetCitiesQuery(
        selectedCountry && selectedState
            ? { countryCode: selectedCountry, stateCode: selectedState }
            : skipToken,
    );

    const [selectedCountryFullName, setSelectedCountryFullName] = useState(addressData?.country || null); // TODO: Shipping addresses
    const [selectedStateFullName, setSelectedStateFullName] = useState(null); // TODO: Shipping addresses

    // console.log(selectedCountryFullName, selectedStateFullName,addressData?.country ,'selectedCountryFullName');

    const [countryCode, setCountryCode] = useState(null);
    const [isCountryDropDownOpen, setIsCountryDropDownOpen] = useState(false);

    const toggleModalScroll = (disable) => {
        setIsCountryDropDownOpen(disable);
        const modalBody = document.querySelector('.ant-modal-body');
        const modalWrapper = document.querySelector('.ant-modal-wrap');
        if (modalBody) {
            modalBody.style.overflow = disable ? 'hidden' : 'auto';
            modalWrapper.style.overflow = disable ? 'hidden' : 'auto';
        }
        if (disable) {
            document.body.style.overflow = 'hidden';
            document.body.style.position = 'fixed';
            document.body.style.width = '100%';
        } else {
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
        }
    };

    useEffect(() => {
        if (addressData) {
            form.setFieldsValue({
                addressTitle: addressData?.addressTitle,
                username: addressData?.username,
                addressLine1: addressData?.addressLine1,
                addressLine2: addressData?.addressLine2,
                city: addressData?.city,
                state: addressData?.state,
                country: addressData?.country,

                id: addressData?.id,
                zipcode: addressData?.zipcode,
                mobileNo: addressData?.mobileNo,
            });

            setSelectedCountry(addressData?.country);
            setSelectedCountryFullName(addressData?.country);
            setSelectedStateFullName(addressData?.state);
            setSelectedState(addressData?.state);
        }
    }, [addressData, form]);

    useEffect(() => {
        const modalBody = document.querySelector('.antModal .ant-modal-body');
        if (!modalBody) return;

        const stopScroll = (e) => e.stopPropagation();
        modalBody.addEventListener('touchmove', stopScroll, { passive: false });

        return () => {
            modalBody.removeEventListener('touchmove', stopScroll);
        };
    }, [isModalOpen]);


    const onFinish = async (values) => {
        try {
            const payload = {
                data: {
                    ...values,
                    country: selectedCountryFullName,
                    state: selectedStateFullName,
                    isShipping: addressType === 'billing' ? false : true,
                    isBilling: addressType === 'billing' ? true : false,
                    countryCode: selectedCountry,
                },
                params: {
                    id: addressData?.id,
                },
            };

            const response = await addAddress(payload).unwrap();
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

    const requiredFields = [
        'addressTitle',
        'username',
        'addressLine1',
        'country',
        'state',
        // 'city',
        'zipcode',
        'mobileNo',
    ];

    // Form validation state
    const handleFormChange = () => {
        const hasErrors = form.getFieldsError().some((field) => field.errors.length);
        // Only check required fields for being touched
        const requiredTouched = requiredFields.every((field) => form.isFieldTouched(field));
        setIsFormValid(requiredTouched && !hasErrors);
    };

    const addressTitleOptions = ['Home', 'Office', 'Others'];

    return (
        <Modal
            title={
                <h2 className="text-base font-semibold text-primaryDark capitalize">
                    Add a New {addressType} Address
                </h2>
            }
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            centered
            closeIcon

            className={`marquee rounded-xl h-[90vh] ${isCountryDropDownOpen ? 'overflow-y-hidden max-h-screen' : 'overflow-y-auto'} max-sm:h-screen max-sm:w-screen max-sm:!my-0`}
            bodyStyle={{ maxHeight: '170vh' }}

        // style={"maxWidth: '600px'"}
        >
            <p className="text-xs text-lightGray mb-6">
                Enter your {addressType} details to ensure smooth and timely deliveries. Save
                multiple addresses for added convenience
            </p>

            <Form
                form={form}
                onFinish={onFinish}
                layout="vertical"
                className="space-y-2"
                onFieldsChange={handleFormChange}
            >
                <Form.Item
                    label={<span className={labelClass}>Address Title</span>}
                    name="addressTitle"
                    rules={[{ required: true, message: 'Please enter the address title' }]}
                >
                    <Select
                        showSearch
                        placeholder="Select address title"
                        className="custom-select w-full"
                        popupClassName="custom-select-dropdown"
                        options={addressTitleOptions.map((title) => ({
                            label: `${title}`,
                            value: `${title}`,
                        }))}
                    />
                </Form.Item>

                <Form.Item
                    label={<span className={labelClass}>Receiver's Name</span>}
                    name="username"
                    rules={[{ required: true, message: "Please enter the receiver's name" }]}
                >
                    <Input
                        className={inputClass}
                        placeholder="Aarohi Mehta"
                    />
                </Form.Item>

                <Form.Item
                    label={<span className={labelClass}>Address Line 1</span>}
                    name="addressLine1"
                    rules={[{ required: true, message: 'Please enter address line 1' }]}
                >
                    <Input
                        className={inputClass}
                        placeholder="Moonlight Avenue"
                    />
                </Form.Item>

                <Form.Item
                    label={<span className={labelClass}>Address Line 2</span>}
                    name="addressLine2"
                >
                    <Input
                        className={inputClass}
                        placeholder="Mango Street"
                    />
                </Form.Item>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        label={<span className={labelClass}>Country</span>}
                        name="country"
                        rules={[{ required: true, message: 'Please select a country' }]}
                    >
                        <CustomSelect
                            id={"country"}

                            options={countriesList?.map((country) => ({
                                label: country.name,
                                value: country.iso2,
                            }))}
                            placeholder="Select country"
                            className="custom-select "
                            filterOption={(input, option) =>
                                option?.children?.toLowerCase().includes(input.toLowerCase())
                            }
                            onChange={(value) => {
                                console.log(value, 'value');
                                const country = countriesList?.find((country) => country.iso2 === value);
                                setSelectedCountryFullName(country?.name);
                                setSelectedCountry(value);
                            }}
                        />
                    </Form.Item>

                    <Form.Item
                        label={<span className={labelClass}>State</span>}
                        name="state"
                        rules={[{ required: true, message: 'Please select a state' }]}
                    >
                        <CustomSelect
                            id={"state"}
                            placeholder="Select state"
                            className="custom-select "
                            showSearch

                            getPopupContainer={(triggerNode) => triggerNode.parentNode}
                            onChange={(value) => {
                                const state = statesList?.find((state) => state.iso2 === value);
                                setSelectedStateFullName(state?.name);
                                setSelectedState(value);
                            }}
                            filterOption={(input, option) =>
                                option?.children?.toLowerCase().includes(input.toLowerCase())
                            }
                            options={statesList?.map((state) => ({
                                label: state.name,
                                value: state.iso2,
                            }))}
                        />

                    </Form.Item>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        label={<span className={labelClass}>City</span>}
                        name="city"
                    // rules={[{ required: true, message: 'Please select a city' }]}
                    >
                        <CustomSelect
                            id={"city"}
                            placeholder="Select city"
                            className="custom-select"
                            showSearch
                            options={citiesList?.map((city) => ({
                                label: city.name,
                                value: city.name,
                            }
                            ))}
                        />
                    </Form.Item>

                    <Form.Item
                        label={<span className={labelClass}>Zip Code</span>}
                        name="zipcode"
                        rules={[{ required: true, message: 'Please enter the zip code' }]}
                    >
                        <Input
                            className={inputClass}
                            placeholder="500034"
                        />
                    </Form.Item>
                </div>

                <Form.Item
                    label={<span className={labelClass}>Phone Number</span>}
                    name="mobileNo"
                    rules={[
                        { required: true, message: 'Please enter the phone number' },
                        {
                            pattern: /^\+?\d{7,15}$/,
                            message: 'Please enter a valid phone number',
                        },
                    ]}
                >
                    <Input
                        className={inputClass}
                        placeholder="(212) 555-0347"
                    />
                </Form.Item>

                <div className="flex justify-end mt-4">
                    <Button
                        type="primary"
                        buttonType="submit"
                        disabled={!isFormValid}
                        loading={isAddressAdding}
                    >
                        Save Changes
                    </Button>
                </div>
            </Form>
        </Modal>
    );
};
export default ShippingAddressModal;
