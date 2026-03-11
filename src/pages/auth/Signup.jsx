import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Modal, message } from 'antd';
import MainIcon from '/Main_Icon.png';
import { useGetAllCountriesQuery } from '../../services/countriesAPI/countriesApi';
import TermsAndConditionsModal from '../../components/Modals/TermsAndConditionsModal';
import { useRegisterMutation } from './authApi';
import { useUpdateUserProfileMutation } from '../usersPage/feature/userApi';
import { nav } from 'framer-motion/client';
import { Link, useNavigate } from 'react-router-dom';
import { setCredentials } from './authSlice';
import { useDispatch } from 'react-redux';
import PrivacyPolicyModal from '../../components/Modals/PrivacyPolicyModal';

const { Option } = Select;

const inputClass = 'text-base text-primaryDark font-medium !bg-bg !border-none !p-4 !outline-none';
const labelClass = 'text-xs text-lightGray';

const Signup = () => {
    const { data: countriesList } = useGetAllCountriesQuery();
    const [updateUserProfile, { userLoading }] = useUpdateUserProfileMutation();
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
    const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    // ✅ RTK Mutation
    const [register, { isLoading, isSuccess, error, data: signupResponseData }] =
        useRegisterMutation();

    const [form] = Form.useForm();

    // ✅ Handle API response
    useEffect(() => {
        if (isSuccess) {
            const { role, token } = signupResponseData;
            dispatch(setCredentials({ user: role, token }));
            localStorage.setItem('authToken', token);
            localStorage.setItem('userRole', role);
            message.success('Account created successfully');
            form.resetFields();
            setAcceptedTerms(false);
            navigate('/user/dashboard');
        }

        if (error) {
            message.error(error?.data?.message || 'Registration failed');
        }
    }, [isSuccess, error, form]);

    // Helper to extract just the phone code (+1) from composite value (US:+1)
    const extractPhoneCode = (compositeValue) => {
        if (!compositeValue) return '';
        return compositeValue.includes(':') ? compositeValue.split(':')[1] : compositeValue;
    };

    const onFinish = async (values) => {
        if (!acceptedTerms) {
            message.warning('Please accept Terms & Conditions');
            return;
        }

        const payload = {
            name: values.name,
            phoneCode: extractPhoneCode(values.phoneCode),
            phoneNumber: values.phoneNumber,
            country: values.country,

            address: {
                addressLine1: values.addressLine1,
                addressLine2: values.addressLine2,
                city: values.city,
                state: values.state,
                zipCode: values.zipCode,
            },

            subscribeToNewsletter: acceptedTerms,
        };

        try {
            await updateUserProfile(payload).unwrap();
            message.success('Profile updated successfully');
            navigate('/');
        } catch (err) {
            message.error(err?.data?.message || 'Update failed');
            console.error('Update error:', err);
        }
    };

    return (
        <div className="min-h-screen max-sm:max-h-screen grid grid-cols-1 md:grid-cols-2 max-sm:flex max-sm:flex-col max-sm:gap-3">
            {/* Left Section */}
            <div className="bg-gray-50 p-10 flex flex-col justify-between md:pt-20">
                <div>
                    <h2 className="text-3xl font-semibold text-primaryDark">
                        Welcome to Shop & Source
                    </h2>
                    <p className="text-lightGray text-sm mt-4">
                        Access your dashboard, track shipments, and manage your global shopping with
                        ease. Signup to get started!
                    </p>
                </div>

                <div className="mt-10 max-sm:mt-7">
                    <img
                        src={MainIcon}
                        alt="login logo"
                        className="w-40 h-40 max-md:w-28 max-md:h-28 max-sm:w-24 max-sm:h-24 mx-auto md:mx-0"
                    />
                </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center justify-center p-10">
                <div className="w-full max-w-md space-y-6">
                    <h3 className="text-3xl font-semibold text-primaryDark">Create Account</h3>

                    <Form
                        form={form}
                        layout="vertical"
                        requiredMark={false}
                        onFinish={onFinish}
                    >
                        {/* Name */}
                        <Form.Item
                            name="name"
                            label={<span className="text-sm text-lightGray">Name</span>}
                            rules={[{ required: true, message: 'Name is required' }]}
                        >
                            <Input
                                className={inputClass}
                                type="text"
                                placeholder="Name"
                            />
                        </Form.Item>

                        {/* Phone */}
                        <Form.Item
                            label={<span className="text-sm text-lightGray">Phone Number</span>}
                            required
                        >
                            <div className="flex gap-2">
                                <Form.Item
                                    name="phoneCode"
                                    noStyle
                                    rules={[{ required: true, message: 'Code required' }]}
                                >
                                    <Select
                                        className="max-w-28 custom-select"
                                        popupClassName="custom-select-dropdown"
                                        showSearch
                                        placeholder="+1"
                                        optionFilterProp="children"
                                        filterOption={(input, option) => {
                                            const searchText = input.toLowerCase();
                                            const country = countriesList?.find(
                                                (c) =>
                                                    `${c.iso2}:+${c.phonecode}` === option?.value,
                                            );
                                            if (!country) return false;
                                            return (
                                                country.name.toLowerCase().includes(searchText) ||
                                                country.iso2.toLowerCase().includes(searchText) ||
                                                country.phonecode.includes(searchText) ||
                                                `+${country.phonecode}`.includes(searchText)
                                            );
                                        }}
                                    >
                                        {countriesList
                                            ?.filter((country) => country.iso2 !== 'UM')
                                            .map((country) => (
                                                <Option
                                                    key={country.id}
                                                    value={`${country.iso2}:+${country.phonecode}`}
                                                >
                                                    {country.iso2} +{country.phonecode}
                                                </Option>
                                            ))}
                                    </Select>
                                </Form.Item>

                                <Form.Item
                                    name="phoneNumber"
                                    noStyle
                                    rules={[{ required: true, message: 'Phone number required' }]}
                                >
                                    <Input
                                        className={inputClass}
                                        type="number"
                                        placeholder="Phone"
                                    />
                                </Form.Item>
                            </div>
                        </Form.Item>

                        {/* Country */}
                        <Form.Item
                            name="country"
                            label={<span className={labelClass}>Country of residence</span>}
                            rules={[{ required: true, message: 'Country is required' }]}
                        >
                            <Select
                                showSearch
                                className="custom-select"
                                popupClassName="custom-select-dropdown"
                                placeholder="Select Country"
                                filterOption={(input, option) =>
                                    option.children.toLowerCase().includes(input.toLowerCase())
                                }
                            >
                                {countriesList?.map((country) => (
                                    <Option
                                        key={country.id}
                                        value={country.name}
                                    >
                                        {country.name}
                                    </Option>
                                ))}
                            </Select>
                        </Form.Item>

                        {/* Address Line 1 */}
                        <Form.Item
                            name="addressLine1"
                            label={<span className={labelClass}>Address Line 1</span>}
                            rules={[{ required: true, message: 'Address Line 1 is required' }]}
                        >
                            <Input
                                className={inputClass}
                                placeholder="House No, Street Name"
                            />
                        </Form.Item>

                        {/* Address Line 2 */}
                        <Form.Item
                            name="addressLine2"
                            label={<span className={labelClass}>Address Line 2</span>}
                        >
                            <Input
                                className={inputClass}
                                placeholder="Apartment, Suite, Landmark (Optional)"
                            />
                        </Form.Item>

                        {/* City */}
                        <Form.Item
                            name="city"
                            label={<span className={labelClass}>City</span>}
                            rules={[{ required: true, message: 'City is required' }]}
                        >
                            <Input
                                className={inputClass}
                                placeholder="Enter City"
                            />
                        </Form.Item>

                        {/* State */}
                        <Form.Item
                            name="state"
                            label={<span className={labelClass}>State / Province</span>}
                            rules={[{ required: true, message: 'State is required' }]}
                        >
                            <Input
                                className={inputClass}
                                placeholder="Enter State"
                            />
                        </Form.Item>

                        {/* Zip Code */}
                        <Form.Item
                            name="zipCode"
                            label={<span className={labelClass}>ZIP / Postal Code</span>}
                            rules={[{ required: true, message: 'ZIP Code is required' }]}
                        >
                            <Input
                                className={inputClass}
                                placeholder="Enter ZIP Code"
                            />
                        </Form.Item>

                        {/* Terms */}
                        <Form.Item>
                            <div className="flex items-start gap-2 mb-3">
                                <input
                                    type="checkbox"
                                    checked={acceptedTerms}
                                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                                    className="mt-1 h-4 w-4"
                                />
                                <span className="text-sm">
                                    I agree to the
                                    <Link
                                        to="/termscondition"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="!text-primaryDark font-medium hover:!text-blue-800 hover:underline ml-1"
                                    >
                                        Terms & Conditions
                                    </Link>
                                    ,
                                    <Link
                                        to="/privacy"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="!text-primaryDark font-medium hover:!text-blue-800 hover:underline ml-1 mr-1"
                                    >
                                        Privacy Policy
                                    </Link>
                                    and would like to recieve updates
                                </span>
                            </div>
                        </Form.Item>

                        {/* Submit */}
                        <Form.Item>
                            <Button
                                htmlType="submit"
                                size="large"
                                block
                                disabled={isLoading || !acceptedTerms}
                                isLoading={isLoading}
                                className="flex justify-end pt-6 max-sm:pt-4 px-10 max-sm:px-4 gap-2 font-normal text-sm border-t-[1px] border-stroke"
                            >
                                {isLoading ? 'Loading...' : 'Submit'}
                            </Button>
                        </Form.Item>
                    </Form>
                </div>
            </div>
        </div>
    );
};

export default Signup;
