import { Checkbox } from 'antd';
import Modal from '../ui/Modal';
// import { Modal } from '../common';
import { Button } from '../common';
import { Typography } from '../common';
import { Plus } from '../../assets/icons/plus/plus';
import { useState } from 'react';
import { useEffect } from 'react';
import { useGetAddressesQuery } from '../../pages/usersPage/feature/userApi';
import { useUpdateDefaultAddressMutation } from '../../pages/usersPage/feature/userApi';
import { successNotification } from './notifications';
import { errorNotification } from './notifications';

const AddressSelectModal = ({
    isModalOpen,
    handleCancel,
    addresses = [],
    tempSelectedAddress,
    type = 'shipping',
    setAddressType,
    setShowAddressModal,
}) => {
    console.log('type', type);
    const [addressList, setAddressList] = useState([]);

    const [defaultSelectedAddressId, setDefaultSelectedAddress] = useState(null);

    const isShipping = type === 'shipping';

    useEffect(() => {
        if (addresses?.length > 0) {
            const filteredAddressType = addresses.filter((address) =>
                isShipping ? address.isShipping : address.isBilling,
            );
            const defaultAddress = addresses.find((address) => address?.isShipping);
            setDefaultSelectedAddress(defaultAddress?.id);
            setAddressList(filteredAddressType);
        }
    }, [addresses?.length]);

    // console.log('selectedAddress', selectedAddress);
    const { refetch } = useGetAddressesQuery();

    const [updateDefaultAddress, { isLoading: isUpdatingDefaultAddress }] =
        useUpdateDefaultAddressMutation();

    const onChangeDefaultAddress = async (id) => {
        // TODO: Shipping addresses
        try {
            const response = await updateDefaultAddress({
                id,
            }).unwrap();

            refetch();
            successNotification(response?.message);
            handleCancel();
        } catch (err) {
            const errorMsg =
                err?.data?.message || // RTK Query structured error
                err?.message || // JavaScript error
                'Something went wrong';
            console.error('discount API error:', err);
            errorNotification(errorMsg);
        }
    };

    const handleSelectAddress = (id) => {
        onChangeDefaultAddress(id);
    };

    return (
        <Modal
            title={
                <h5 className="text-sm font-semibold mt-[10px]">{`Select ${
                    type === 'billing' ? 'Billing' : 'Shipping'
                } Address`}</h5>
            }
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            centered
            style={{ width: 1000 }}
            bodyStyle={{ padding: 24 }}
        >
            <div className="flex flex-col gap-4 max-h-[50vh] overflow-y-auto">
                {addressList?.map((address) => (
                    <div
                        key={address?.id}
                        onClick={() => setDefaultSelectedAddress(address?.id)}
                        className={`cursor-pointer rounded-lg border-[1px] ${
                            address?.id === tempSelectedAddress ? 'border-lime' : 'border-stroke'
                        } p-4 flex gap-2 items-start`}
                    >
                        <div className="flex flex-col gap-2">
                            <h5 className="text-xs font-normal text-lightGray">
                                {address.addressTitle}
                            </h5>
                            <h4 className="text-xs font-medium">
                                {[
                                    address?.username,
                                    address?.addressLine1,
                                    address?.addressLine2,
                                    address?.city,
                                    address?.state,
                                    address?.country,
                                    address?.zipcode,
                                ]
                                    .filter(Boolean)
                                    .join(', ')}
                            </h4>
                            <h5 className="text-xs font-normal text-lightGray">
                                {address.mobileNo}
                            </h5>
                        </div>
                        <Checkbox
                            checked={address?.id === defaultSelectedAddressId}
                            className="custom-rounded-checkbox"
                        />
                    </div>
                ))}
            </div>
            <Button
                type="secondary"
                className="w-full !py-[8px] !px-[12px] !rounded-[8px] mt-[20px]"
                onClick={() => {
                    setAddressType('shipping');
                    setShowAddressModal(true);
                    handleCancel();
                }}
            >
                <Typography
                    type="b4"
                    className="!text-black-500 !font-medium text-center flex items-center justify-center gap-2"
                >
                    Add a new {type} address <Plus />
                </Typography>
            </Button>
            <div className="flex justify-between mt-6 gap-2">
                <Button
                    type="secondary"
                    onClick={handleCancel}
                    className="rounded-lg p-3 cursor-pointer border border-stroke bg-white text-primaryDark w-1/2"
                >
                    Back
                </Button>
                <Button
                    type="primary"
                    onClick={() => {
                        handleSelectAddress(defaultSelectedAddressId);
                    }}
                    className="rounded-lg p-3 cursor-pointer bg-primaryDark text-white w-1/2"
                >
                    Confirm
                </Button>
            </div>
        </Modal>
    );
};

export default AddressSelectModal;
