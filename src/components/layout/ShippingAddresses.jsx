import { useState } from 'react';
import {
    AimOutlined,
    CheckCircleFilled,
    EditOutlined,
    PhoneOutlined,
    PlusOutlined,
    UserOutlined,
} from '@ant-design/icons';
import { Button, Divider } from 'antd';
import ShippingAddressModal from '../Modals/ShippingAddressModal';
import { useGetAddressesQuery } from '../../pages/usersPage/feature/userApi';
import MapPinArea from '../../assets/icons/MapPinArea.svg';
import Signpost from '../../assets/icons/Signpost.svg';
import MapTrifold from '../../assets/icons/MapTrifold.svg';
import Mailbox from '../../assets/icons/Mailbox.svg';

// New component for Address Details
const AddressDetails = ({ address, setSelectedAddress, showModal }) => {
    return (
        <div className="border border-stroke rounded-lg p-4">
            <div className="text-base text-primaryDark font-semibold mb-4">
                {address?.addressTitle}
            </div>
            <Divider className="my-2" />
            <div className="space-y-4 pt-4">
                <div className="flex justify-between gap-2 mb-4">
                    <div className="bg-bg rounded-lg p-2 h-10 w-10 flex justify-center items-center">
                        <UserOutlined />
                    </div>
                    <div className="flex flex-col gap-1 w-full">
                        <h6 className="text-lightGray text-xs">Receiver's Name</h6>
                        <h5 className="text-sm font-medium">{address?.username}</h5>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                {[
                    {
                        logo: <AimOutlined />,
                        label: 'Address Line 1',
                        value: address?.addressLine1,
                    },
                    {
                        logo: (
                            <img
                                src={MapPinArea}
                                alt="icon"
                                className="w-5"
                            />
                        ),
                        label: 'Address Line 2',
                        value: address?.addressLine2,
                    },
                    {
                        logo: (
                            <img
                                src={Signpost}
                                alt="icon"
                                className="w-5"
                            />
                        ),
                        label: 'City',
                        value: address?.city,
                    },
                    {
                        logo: (
                            <img
                                src={MapTrifold}
                                alt="icon"
                                className="w-5"
                            />
                        ),
                        label: 'State',
                        value: address?.state,
                    },
                    {
                        logo: (
                            <img
                                src={Mailbox}
                                alt="icon"
                                className="w-5"
                            />
                        ),
                        label: 'Zip Code',
                        value: address?.zipcode,
                    },
                    {
                        logo: <PhoneOutlined className="rotate-90" />,
                        label: 'Phone Number',
                        value: address?.mobileNo,
                    },
                ].map((item, i) => (
                    <div
                        key={i}
                        className="flex justify-between gap-2 col-span-1 max-sm:col-span-2"
                    >
                        <div className="bg-bg rounded-lg p-2 h-10 w-10 flex justify-center items-center">
                            {item.logo}
                        </div>
                        <div className="flex flex-col gap-1 w-full">
                            <h6 className="text-lightGray text-xs">{item.label}</h6>
                            <h5 className="text-sm font-medium">{item.value}</h5>
                        </div>
                    </div>
                ))}
            </div>
            <Divider className="my-2" />
            <div className="flex gap-2">
                <Button
                    onClick={() => {
                        setSelectedAddress(address);
                        showModal();
                    }}
                    icon={<EditOutlined />}
                    className="no-hover-btn flex-1"
                >
                    Edit
                </Button>
                <Button
                    iconPosition="end"
                    icon={<CheckCircleFilled />}
                    className="no-hover-btn flex-1"
                >
                    Default Address
                </Button>
            </div>
        </div>
    );
};

export default function ShippingAddresses() {
    const { data: addressesList, error, isLoading } = useGetAddressesQuery();
    const [selectedAddress, setSelectedAddress] = useState({});
    const [isModalOpen, setIsModalOpen] = useState(false);

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleOk = () => {
        setIsModalOpen(false);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setSelectedAddress({});
    };

    return (
        <div className="p-6 mx-auto bg-white rounded-xl">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-base font-semibold text-primaryDark">
                        My Shipping Addresses
                    </h2>
                    <p className="text-sm text-lightGray mt-2 max-w-[60%]">
                        Manage your saved shipping addresses for hassle-free deliveries. Set a
                        default address or add new ones to receive your parcels wherever you prefer.
                    </p>
                </div>
                <button
                    onClick={showModal}
                    className="flex flex-row items-center flex-nowrap gap-1 px-4 py-2 border-[1px] border-stroke rounded-lg cursor-pointer transition text-xs font-medium"
                >
                    Add a New Address
                    {/* <Plus size={16} /> */}
                    <span>
                        <PlusOutlined />
                    </span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {addressesList?.data?.length > 0 &&
                    addressesList?.data.map((address) => (
                        <AddressDetails
                            key={address?.id}
                            address={address}
                            setSelectedAddress={setSelectedAddress}
                            showModal={showModal}
                        />
                    ))}
            </div>
            <ShippingAddressModal
                isModalOpen={isModalOpen}
                handleOk={handleOk}
                handleCancel={handleCancel}
                addressData={selectedAddress}
            />
        </div>
    );
}
