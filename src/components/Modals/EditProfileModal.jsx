import { Modal, Input, Button, Form, Select } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import {
    useUpdateUserProfileMutation,
    useEditUserEmailMutation,
    useVerifyUserEmailMutation,
} from '../../pages/usersPage/feature/userApi';

import { useUploadParcelFileMutation } from '../../pages/parcelManagement/feature/parcelApi';
import { useEffect, useState } from 'react';
import { setUserDetails } from '../../pages/usersPage/feature/userSlice';
import { successNotification } from './notifications';
const { Option } = Select;
import {
    useGetAllCountriesQuery,
    useGetCitiesQuery,
    useGetStatesQuery,
} from '../../services/countriesAPI/countriesApi';

export default function EditProfileModal({ isModalOpen, handleCancel }) {
    const [form] = Form.useForm();
    const watchedEmail = Form.useWatch('email', form);
    const { userDetails } = useSelector((state) => state.user);
    const labelClass = 'text-xs text-lightGray';
    const inputClass =
        'text-base text-primaryDark font-medium !bg-bg !border-none !p-4 !outline-none';
    const [updateUserProfile, { isLoading }] = useUpdateUserProfileMutation();
    const [editUserEmail, { isLoading: editLoading }] = useEditUserEmailMutation();
    const [verifyUserEmail, { isLoading: isVerifying }] = useVerifyUserEmailMutation();
    const [uploadFile] = useUploadParcelFileMutation();
    const [isPhotoUploading, setIsPhotoUploading] = useState(false);
    const [isOtpSend, setIsOtpSend] = useState(false);
    const [isOtpVerified, setIsOtpVerified] = useState(false);
    const [profileImage, setProfileImage] = useState(userDetails?.profileImage);
    const dispatch = useDispatch();
    const { data: countriesList } = useGetAllCountriesQuery();
    useEffect(() => {
        setProfileImage(userDetails?.profileImage);
    }, [userDetails]);

    // Helper to build unique phone code value (iso2:+phonecode) from stored phoneCode
    const getPhoneCodeValue = (phoneCode, countryName) => {
        if (!countriesList) return phoneCode || '+91';
        const code = phoneCode
            ? phoneCode.startsWith('+')
                ? phoneCode
                : `+${phoneCode}`
            : '+91';
        // Try to find by country name first (most accurate for shared codes like +1)
        if (countryName) {
            const match = countriesList.find(
                (c) => c.name === countryName && `+${c.phonecode}` === code,
            );
            if (match) return `${match.iso2}:${code}`;
        }
        // Fallback: find first country matching the phone code
        const match = countriesList.find((c) => `+${c.phonecode}` === code);
        if (match) return `${match.iso2}:${code}`;
        return code;
    };

    // Helper to extract just the phone code (+1) from composite value (US:+1)
    const extractPhoneCode = (compositeValue) => {
        if (!compositeValue) return '';
        return compositeValue.includes(':') ? compositeValue.split(':')[1] : compositeValue;
    };

    // Initialize form fields when userDetails becomes available
    useEffect(() => {
        if (userDetails && isModalOpen) {
            form.setFieldsValue({
                fullName: userDetails.fullName || '',
                email: userDetails.email || '',
                phoneNumber: userDetails.phoneNumber || '',
                address: userDetails.address || '',
                country: userDetails.country || '',
                phoneCode: getPhoneCodeValue(userDetails.phoneCode, userDetails.country),
            });
        }
    }, [userDetails, isModalOpen, form, countriesList]);

    const onSubmit = async (values) => {
        const updatesValues = {
            ...values,
            profileImage: profileImage,
            phoneCode: extractPhoneCode(values.phoneCode),
        };
        try {
            const response = await updateUserProfile(updatesValues);
            if (response.data) {
                dispatch(
                    setUserDetails({
                        data: {
                            ...userDetails,
                            profileImage: profileImage,
                            phoneCode: extractPhoneCode(values.phoneCode),
                        },
                    }),
                );
                setIsOtpVerified(false);
                setIsOtpSend(false);
                form.resetFields();
                handleCancel();
            }
            successNotification(response?.data?.message || 'Profile updated successfully');
        } catch (error) {
            console.error('Error updating user profile:', error);
        }
    };

    const handleUploadFiles = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            setIsPhotoUploading(true);

            const response = await uploadFile(formData).unwrap();

            if (response?.data) {
                setProfileImage(response?.data);
                successNotification('Image uploaded successfully');
            }
        } catch (error) {
            console.error('Upload failed', error);
            message.error('Failed to upload file. Please try again.');
        } finally {
            setIsPhotoUploading(false);
        }
    };

    return (
        <Modal
            title="Edit Profile"
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            centered
            className="rounded-xl"
        >
            <Form
                form={form}
                initialValues={{
                    fullName: userDetails?.fullName,
                    email: userDetails?.email,
                    phoneNumber: userDetails?.phoneNumber,
                    phoneCode: getPhoneCodeValue(userDetails?.phoneCode, userDetails?.country),
                    address: userDetails?.address,
                    country: userDetails?.country,
                }}
                layout="vertical"
                onFinish={onSubmit}
                className="space-y-4"
            >
                {/* Profile Picture */}
                <div className="flex flex-col">
                    <img
                        src={profileImage}
                        alt="Profile"
                        className="w-20 h-20 rounded-full object-cover"
                    />
                    <label
                        htmlFor={!isPhotoUploading ? 'image-upload' : undefined}
                        className="p-3 mt-6 rounded-lg text-xs w-fit font-medium border-[1px] border-stroke cursor-pointer"
                        type="button"
                    >
                        {isPhotoUploading ? 'Uploading...' : 'Change Profile Picture'}
                    </label>
                    <div className="hidden">
                        <Input
                            onChange={(e) => handleUploadFiles(e)}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            id="image-upload"
                        />
                    </div>
                </div>

                {/* Name */}
                <Form.Item
                    label={<span className={labelClass}>Name</span>}
                    name="fullName"
                    className="!mb-4"
                >
                    <Input
                        className={inputClass}
                        placeholder="Name"
                    />
                </Form.Item>

                {/* Email */}
                {/* <Form.Item label={<span className={labelClass}>Email Address</span>} name="email" className="!mb-4">
          <Input disabled className={inputClass} placeholder="email" type="email" value={userDetails?.email} />
        </Form.Item> */}
                <Form.Item
                    label={<span className={labelClass}>Email Address</span>}
                    name="email"
                    className="!mb-4"
                    rules={[
                        {
                            required: true,
                            message: 'Please input your email!',
                        },
                        {
                            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: 'Please enter a valid email address!',
                        },
                    ]}
                >
                    <Input
                        className={inputClass}
                        placeholder="Email"
                        type="email"
                        suffix={
                            <Button
                                type="primary"
                                size="small"
                                loading={isVerifying || editLoading}
                                onClick={async (e) => {
                                    try {
                                        e.preventDefault();
                                        if (!watchedEmail) return;

                                        if (!isOtpSend) {
                                            // Send OTP
                                            await editUserEmail({
                                                newEmail: watchedEmail,
                                            }).unwrap();
                                            setIsOtpSend(true);
                                            setIsOtpVerified(false); // reset
                                            successNotification('OTP sent to your new email');
                                        } else {
                                            // Verify OTP
                                            const otpValue = form.getFieldValue('otp');
                                            if (!otpValue || otpValue.length !== 6) {
                                                return;
                                            }

                                            await verifyUserEmail({
                                                newEmail: watchedEmail,
                                                otp: otpValue,
                                            }).unwrap();
                                            setIsOtpVerified(true);
                                            successNotification('Email verified successfully');
                                        }
                                    } catch (err) {
                                        console.error('OTP Error:', err);
                                    }
                                }}
                                disabled={
                                    !watchedEmail ||
                                    watchedEmail === userDetails?.email ||
                                    (isOtpSend && isOtpVerified)
                                }
                            >
                                {isOtpSend
                                    ? isOtpVerified
                                        ? 'Verified'
                                        : 'Verify OTP'
                                    : 'Send OTP'}
                            </Button>
                        }
                    />
                </Form.Item>
                {watchedEmail !== userDetails?.email && (
                    <Form.Item
                        label={
                            <span className="text-xs text-lightGray">
                                {`Enter the one-time password sent to your email ${form.getFieldValue(
                                    'email',
                                )} to continue.`}
                            </span>
                        }
                        name="otp"
                        rules={[
                            {
                                required: false,
                                message: 'Please enter the OTP!',
                            },
                            {
                                len: 6,
                                message: 'OTP must be 6 digits!',
                            },
                        ]}
                    >
                        <Input.OTP
                            length={6}
                            className="w-full"
                            inputStyle={{
                                width: '45px',
                                height: '45px',
                                margin: '0 4px',
                                fontSize: '16px',
                                borderRadius: '4px',
                                border: '1px solid var(--color-stroke)',
                            }}
                        />
                    </Form.Item>
                )}

                {/* Phone Number */}
                <Form.Item
                    label={<span className={labelClass}>Phone Number</span>}
                    className="!mb-4"
                >
                    <div className="flex gap-2">
                        <Form.Item
                            name="phoneCode"
                            noStyle
                        >
                            <Select
                                className={`max-w-28 custom-select`}
                                popupClassName="custom-select-dropdown"
                                showSearch
                                placeholder="Search"
                                optionFilterProp="children"
                                filterOption={(input, option) => {
                                    const searchText = input.toLowerCase();
                                    const country = countriesList?.find(
                                        (c) =>
                                            `${c.iso2}:+${c.phonecode}` ===
                                            option?.value,
                                    );
                                    if (!country) return false;
                                    return (
                                        country.name
                                            .toLowerCase()
                                            .includes(searchText) ||
                                        country.iso2
                                            .toLowerCase()
                                            .includes(searchText) ||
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
                        >
                            <Input
                                className={inputClass}
                                placeholder="Phone"
                            />
                        </Form.Item>
                    </div>
                </Form.Item>

                {/* Country */}
                <Form.Item
                    label={<span className={labelClass}>Country</span>}
                    name="country"
                    className="!mb-4"
                >
                    <Select
                        showSearch
                        filterOption={(input, option) =>
                            option?.children?.toLowerCase().includes(input.toLowerCase())
                        }
                        defaultValue={'Select'}
                        className={`custom-select`}
                        popupClassName="custom-select-dropdown"
                    >
                        {countriesList?.map((country) => (
                            <Option
                                key={country.id}
                                value={`${country.name}`}
                            >
                                {country.name}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                {/* Save Changes Button */}
                <div className="flex justify-end mt-9">
                    <button
                        disabled={isPhotoUploading || isLoading || editLoading}
                        htmlType="submit"
                        className="bg-primaryDark p-3 text-white text-sm font-medium rounded-lg cursor-pointer"
                    >
                        Save Changes
                    </button>
                </div>
            </Form>
        </Modal>
    );
}
