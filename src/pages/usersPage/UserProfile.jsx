import React, { useRef, useState } from 'react';
import PersonalInfoCard from '../../components/profile/PersonalInfoCard';
import MembershipDetails from '../../components/ui/MembershipDetails';
import { Card, Modal, message, Upload, Input } from 'antd';
import CustomerDashboardShippingAddressSection from '../dashboard/CustomerDashboardShippingAddressSection';
import KYCVerificationCard from '../../components/profile/KYCVerificationCard';
import UnitsSettingCard from '../../components/profile/UnitsSettingCard';
import { InboxOutlined } from '@ant-design/icons';
import { useUploadParcelFileMutation } from '../parcelManagement/feature/parcelApi';
import { successNotification } from '../../components/Modals/notifications';
import { useGetProfileQuery, useUpdateUserProfileMutation } from './feature/userApi';
import { setUserDetails } from './feature/userSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import SignOut from '../../../src/assets/icons/SignOut.svg';
import moment from 'moment';
import { Button } from '../../components/common';
import { LogoutButton } from '../../components/profile/LogoutButton';
import { ContactSupportModal } from '../../components/Modals/ContactSupportModal';
const ProfilePage = () => {
    const [showImagePickModal, setShowImagePickModal] = useState(false);
    const [isPhotoUploading, setIsPhotoUploading] = useState(false);
    const [profileImage, setProfileImage] = useState();
    const [uploadFile] = useUploadParcelFileMutation();
    const { userDetails } = useSelector((state) => state.user);
    const [updateUserProfile, { isLoading }] = useUpdateUserProfileMutation();
    const [inputFileValue, setInputFileValue] = useState('');
    const dispatch = useDispatch();
    const fileInputRef = useRef(null);
    const { Dragger } = Upload;
    const navigate = useNavigate();
    const [isLogoutCLick, setLogoutClick] = useState(false);
    const [isContactSupportModalOpen, setIsContactSupportModalOpen] = useState(false);
    const handleLogout = () => {
        localStorage.clear();
        window.location.reload();
        navigate('/login');
    };
    
    // PRODUCTION FIX: Find active membership with priority (paid > free)
    const activePaidMembership = userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'paid'
    );
    const userMembership = activePaidMembership || userDetails?.userMemberships?.find(
        um => um.isActive && um.membership?.membershipType === 'free'
    ) || {};
    
    const { membershipType: rawType } =
        userMembership?.membership || {};

    const membershipType = rawType && rawType !== "free" ? "Premium" : "Free";

    const { startDate, endDate } = userMembership || {};
    const props = {
        name: 'file',
        // action: 'https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload',
        async onChange(info) {
            // console.log(info.file.originFileObj, 'infoinfoinfoinfoinfoinfoinfoinfoinfo');
            const file = info.file.originFileObj;
            if (!file) return;
            const formData = new FormData();
            formData.append('file', file);
            try {
                setIsPhotoUploading(true);
                const response = await uploadFile(formData).unwrap();

                if (response?.data) {
                    // console.log(response, 'responseresponseresponseresponseresponse');
                    // setProfileImage(response?.data)
                    successNotification('Image uploaded successfully');
                }
            } catch (error) {
                console.error('Upload failed', error);
                message.error('Failed to upload file. Please try again.');
            } finally {
                setIsPhotoUploading(false);
            }
            // const { status } = info.file;
            // if (status !== 'uploading') {
            //     console.log(info.file, info.fileList);
            // }
            // if (status === 'done') {
            //     message.success(`${info.file.name} file uploaded successfully.`);
            // } else if (status === 'error') {
            //     message.error(`${info.file.name} file upload failed.`);
            // }
        },
        onDrop(e) {
            console.log('Dropped files', e.dataTransfer.files);
        },
    };
    const handleUploadFiles = async (e) => {
        setInputFileValue(e.target.files[0]);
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
    const onClickAlternateIDFunc = () => {
        setShowImagePickModal(!showImagePickModal);
    };
    const handleOk = () => {
        setShowImagePickModal(!showImagePickModal);
    };
    const handleCancel = () => {
        setInputFileValue('');
        setShowImagePickModal(!showImagePickModal);
    };
    const onClickAddAlternateId = async () => {
        const updatesValues = { alternateDoc: profileImage };
        try {
            const response = await updateUserProfile(updatesValues);
            if (response.data) {
                dispatch(
                    setUserDetails({
                        data: {
                            ...userDetails,
                            alternateDoc: profileImage,
                        },
                    }),
                );
                successNotification('Alternate Id updated successfully');
                handleCancel();
            }
        } catch (error) {
            console.error('Error updating user profile:', error);
        }
    };
    return (
        <>
            <div className="relative p-4 max-sm:p-4 bg-bg space-y-6 max-sm:space-y-4 h-[calc(100vh)] max-sm:h-fit overflow-y-auto min-md:pt-20">
                <div className="">
                    {/* <ProfileHeader /> */}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2 sm:mt-6 ">
                        <div className="gap-y-6 flex flex-col">
                            <PersonalInfoCard />
                            {/* <UnitsSettingCard /> */}
                            <KYCVerificationCard onClickAlternateId={onClickAlternateIDFunc} />
                            {/* Logout */}
                            {/* <Button
                                type="secondary"
                                onClick={() => setLogoutClick(true)}
                                className="bg-white p-3 h-10 w-30 flex gap-2 justify-center items-center rounded-lg cursor-pointer  shadow- hover:shadow-xl transition-shadow duration-300
                                "
                            >
                                <h4 className="font-semibold text-sm">Logout</h4>
                                <img
                                    src={SignOut}
                                    alt="sign out"
                                    className="cursor-pointer h-5 w-5"
                                />
                            </Button> */}
                            <div className="max-sm:hidden">
                                <LogoutButton onClick={() => setLogoutClick(true)} />
                            </div>
                        </div>

                        <div className="gap-y-6 flex flex-col">
                            <MembershipDetails
                                membershipType={
                                    typeof membershipType === 'string' && membershipType
                                        ? membershipType.charAt(0).toUpperCase() +
                                        membershipType.slice(1)
                                        : '-'
                                }
                                membershipTier="Membership"
                                billingCycle={
                                    typeof billingCycle === 'string' &&
                                        billingCycle &&
                                        membershipType !== 'free'
                                        ? billingCycle.charAt(0).toUpperCase() +
                                        billingCycle.slice(1)
                                        : '-'
                                }
                                subscriptionId="1234567890"
                                subscriptionDate={
                                    membershipType !== 'free'
                                        ? moment(startDate).format('D MMMM, YYYY')
                                        : '-'
                                }
                                expiryDate={
                                    membershipType !== 'free'
                                        ? moment(endDate).format('D MMMM, YYYY')
                                        : '-'
                                }
                                showPlansAndFeaturesButton={true}
                            />
                            <CustomerDashboardShippingAddressSection isKyc={false} />



                            <div className=" bg-white p-6 rounded-lg">
                                <div className=" text-primaryDark font-semibold text-base">
                                    Need Help?
                                </div>
                                <p className=" text-lightGray text-xs mt-2 mb-4">
                                    We're here for you! Reach out if you have any questions or need
                                    assistance with your parcel, payment, or account.
                                </p>
                                <Button
                                    type="secondary"
                                    onClick={() => setIsContactSupportModalOpen((prev) => !prev)}
                                    className="border border-stroke rounded-lg px-3 py-2 font-medium text-xs"
                                >
                                    Contact Support
                                </Button>
                            </div>


                            <div className="hidden pb-[60px] max-sm:block">
                                <LogoutButton onClick={() => setLogoutClick(true)} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Modal
                title="Upload Image"
                open={showImagePickModal}
                onOk={handleOk}
                onCancel={handleCancel}
                footer={null}
                centered
                className="w-[90%]"
                destroyOnHidden
                cancelButtonProps={{
                    disabled: isPhotoUploading,
                }}
            >
                {/* <Dragger {...props}>
                    <p className="ant-upload-drag-icon">
                        <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">Click or drag file to this area to upload</p>
                    <p className="ant-upload-hint">
                        Support for a single or bulk upload. Strictly prohibited from uploading company data or other
                        banned files.
                    </p>
                </Dragger> */}

                <div className="flex justify-center">
                    <Input
                        ref={fileInputRef}
                        onChange={handleUploadFiles}
                        type="file"
                        accept="image/*"
                        id="image-upload"
                        className="!hidden"
                    />
                    {!profileImage ? (
                        <label
                        htmlFor="image-upload"
                        className="flex flex-col justify-center items-center gap-2 w-44 h-44 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-gray-500 hover:text-gray-600 transition-all"
                        >
                        <InboxOutlined className="text-3xl" />
                        <span className="text-sm font-medium">
                            {userDetails?.alternateDoc ? 'Update Alternate Id' : 'Add Alternate Id'}
                        </span>
                        <span className="text-xs text-gray-400">(JPG, PNG up to 5MB)</span>
                        </label>
                    ) : (
                        <div className="relative w-44 h-44">
                        <img
                            src={profileImage}
                            alt="preview"
                            className="w-full h-full object-cover rounded-xl shadow-sm"
                        />
                        <label
                            htmlFor="image-upload"
                            className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs px-3 py-1 rounded cursor-pointer hover:bg-black/80 transition"
                        >
                            Change image
                        </label>
                        </div>
                    )}
                </div>

                <div
                    style={{
                        display: 'flex',
                        width: '100%',
                        justifyContent: 'flex-end',
                    }}
                >
                    <Button
                        type="default"
                        className="rounded-md mt-2 self-end"
                        onClick={onClickAddAlternateId}
                        disabled={isPhotoUploading || inputFileValue == ''}
                    >
                        {userDetails?.alternateDoc ? 'Update Alternate Id' : 'Add Alternate Id'}
                    </Button>
                </div>
            </Modal>
            <Modal
                title="Confirm Logout"
                open={isLogoutCLick}
                onOk={handleLogout}
                onCancel={() => {
                    setLogoutClick(false);
                }}
                okText="Logout"
                cancelText="Cancel"
                okButtonProps={{ danger: true }}
                centered
            >
                <p>Are you sure you want to logout?</p>
            </Modal>

            <ContactSupportModal
                isModalVisible={isContactSupportModalOpen}
                handleCancel={() => setIsContactSupportModalOpen((prev) => !prev)}
            />
        </>
    );
};

export default ProfilePage;
