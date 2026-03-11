import React, { useState } from 'react';
import { Card, Avatar } from 'antd';
import {
    EditOutlined,
    MailOutlined,
    PhoneOutlined,
    FlagOutlined,
    CalendarOutlined,
    UserOutlined,
} from '@ant-design/icons';
import EditProfileModal from '../Modals/EditProfileModal';
import { useSelector } from 'react-redux';
import formatDate from '../../services/helper';
import personPlaceholder from '../../assets/images/personPlaceholder.png';
import { Typography } from '../../components/common/Typography/Typography';
import UserIcon from './../../assets/icons/user-profile/UserIcon.svg';
import PencilIcon from './../../assets/icons/user-profile/PencilIcon.svg';
import MailIcon from '../../assets/icons/user-profile/mailicon.svg';
import PhoneIcon from '../../assets/icons/dashboard/Phone.svg';
import CalenderIcon from '../../assets/icons/user-profile/calender.svg';
import FlagIcon from '../../assets/icons/user-profile/flag.svg';
import AvatarSparkle from '../../assets/icons/user-profile/avatarsparkle.svg';
import { useGetAllCountriesQuery } from '../../services/countriesAPI/countriesApi';

const PersonalInfoCard = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { userDetails } = useSelector((state) => state.user);
    const { data: countriesList } = useGetAllCountriesQuery();
    const isPremiumUser =
        userDetails?.userMemberships?.length > 0
            ? userDetails.userMemberships[0]?.membership?.membershipType === 'paid'
                ? true
                : false
            : false;
    let phoneCode = userDetails?.phoneCode;
    if (countriesList && userDetails?.country) {
        const country = countriesList?.find((c) => c?.name === userDetails?.country);
        if (country) {
            phoneCode = `+${country?.phonecode}`;
        }
    }

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };
    return (
        <Card
            title={
                <Typography
                    variant="span"
                    type="b2"
                    className="!text-black-500"
                >
                    Personal Information
                </Typography>
            }
            className="rounded-xl !shadow-none"
            styles={{
                header: { borderBottom: 'none' },
                body: { padding: '24px' },
                title: { paddingTop: '24px' },
            }}
            extra={
                <div
                    onClick={showModal}
                    className=" cursor-pointer"
                >
                    <img
                        src={PencilIcon}
                        alt=""
                        className=" border border-gray-50 rounded-lg size-8 p-2"
                    />
                </div>
            }
        >
            <div className="flex items-start gap-8 flex-col">
                <div
                    className={`relative border-[3px]  rounded-full ${
                        isPremiumUser ? 'border-[#a3bf55]' : ''
                    }`}
                >
                    <Avatar
                        size={80}
                        src={userDetails?.profileImage || personPlaceholder}
                    />
                    {isPremiumUser && (
                        <img
                            src={AvatarSparkle}
                            alt=""
                            className="absolute size-9 -bottom-[0px] -right-[5.5px]"
                        />
                    )}
                    {/* <div className="absolute -bottom-1 -right-1 bg-lime-300 p-1 rounded-full border border-white">
            <UserOutlined className="text-black text-xs" />
          </div> */}
                </div>

                <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-6 w-full">
                    {userDetails?.fullName && (
                        <div className="flex items-start gap-3 col-span-1">
                            <img
                                src={UserIcon}
                                alt=""
                                className=" size-10 px-[10px] py-[7.5px] bg-gray-100 rounded-[3.33px] "
                            />
                            <div className=" flex flex-col">
                                <Typography
                                    variant="span"
                                    type="b4"
                                    className="!text-gray-800 !font-normal text-xs"
                                >
                                    Name
                                </Typography>
                                <Typography
                                    variant="span"
                                    type="b3"
                                    className=" !text-black-500  text-sm mt-1"
                                >
                                    {userDetails?.fullName}
                                </Typography>
                            </div>
                        </div>
                    )}

                    <div className="flex items-start gap-3 col-span-1">
                        <img
                            src={MailIcon}
                            alt=""
                            className=" size-10 px-[10px] py-[7.5px] bg-gray-100 rounded-[3.33px] "
                        />
                        <div className="flex flex-col">
                            <Typography
                                variant="span"
                                type="b4"
                                className="!text-gray-800 !font-normal text-xs"
                            >
                                Email Address
                            </Typography>
                            <Typography
                                variant="span"
                                type="b3"
                                className="!text-black-500 text-sm mt-1 break-all"
                            >
                                {userDetails?.email}
                            </Typography>
                        </div>
                    </div>
                    {userDetails?.phoneNumber && (
                        <div className="flex items-start gap-3 col-span-1">
                            <img
                                src={PhoneIcon}
                                alt=""
                                className=" size-10 px-[10px] py-[7.5px] bg-gray-100 rounded-[3.33px] "
                            />
                            <div className=" flex flex-col">
                                <Typography
                                    variant="span"
                                    type="b4"
                                    className="!text-gray-800 !font-normal text-xs"
                                >
                                    Phone Number
                                </Typography>
                                <Typography
                                    variant="span"
                                    type="b3"
                                    className=" !text-black-500  text-sm mt-1"
                                >
                                    {userDetails?.phoneCode} - {userDetails?.phoneNumber}
                                </Typography>
                            </div>
                        </div>
                    )}
                    {userDetails?.country && (
                        <div className="flex items-start gap-3 col-span-1">
                            <img
                                src={FlagIcon}
                                alt=""
                                className=" size-10 px-[10px] py-[7.5px] bg-gray-100 rounded-[3.33px] "
                            />
                            <div className=" flex flex-col">
                                <Typography
                                    variant="span"
                                    type="b4"
                                    className="!text-gray-800 !font-normal text-xs"
                                >
                                    Country
                                </Typography>
                                <Typography
                                    variant="span"
                                    type="b3"
                                    className=" !text-black-500  text-sm mt-1"
                                >
                                    {userDetails?.country}
                                </Typography>
                            </div>
                        </div>
                    )}

                    <div className="flex items-start gap-3 col-span-1">
                        <img
                            src={CalenderIcon}
                            alt=""
                            className=" size-10 px-[10px] py-[7.5px] bg-gray-100 rounded-[3.33px] "
                        />

                        <div className=" flex flex-col">
                            <Typography
                                variant="span"
                                type="b4"
                                className="!text-gray-800 !font-normal text-xs"
                            >
                                Account Created On
                            </Typography>
                            <Typography
                                variant="span"
                                type="b3"
                                className=" !text-black-500  text-sm mt-1"
                            >
                                {formatDate(userDetails?.createdAt)}
                            </Typography>
                        </div>
                    </div>
                </div>
            </div>
            <EditProfileModal
                isModalOpen={isModalOpen}
                handleCancel={handleCancel}
            />
        </Card>
    );
};

export default PersonalInfoCard;
