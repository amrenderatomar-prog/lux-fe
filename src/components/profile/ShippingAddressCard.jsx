import React, { useState } from 'react';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { Switch } from 'antd';
import { Typography } from '../common';
import { Spinner } from '../../assets';

const ShippingAddressCard = ({
    title = 'My Shipping Address',
    addresses = [],
    onAdd,
    onEdit,
    onToggleDefaultAddress,
    isAddressAdding,
}) => {
    const [selectedAddressId, setSelectedAddressId] = useState(null);

    const hasAddresses = addresses?.length > 0;

    // Filter addresses by isShipping and sort so that default address appears at the top
    const sortedAddresses =
        addresses
            ?.slice()
            ?.filter((address) => address?.isShipping)
            ?.sort((a, b) => (b?.isdefault ? 1 : 0) - (a?.isdefault ? 1 : 0)) || [];

    return (
        <div className={`bg-white rounded-lg p-6 max-sm:p-4 ${hasAddresses ? 'h-max' : ''}`}>
            <div className="flex justify-between items-center mb-4">
                <Typography
                    variant="h3"
                    type="b2"
                    className="!text-black-500 mb-4"
                >
                    {title}
                </Typography>
                <div
                    className="rounded-lg border-[1px] border-gray-50 px-2 py-1 cursor-pointer"
                    onClick={onAdd}
                >
                    <PlusOutlined />
                </div>
            </div>

            {hasAddresses ? (
                <div className="flex flex-col gap-4">
                    {sortedAddresses?.map((address) => (
                        <div
                            key={address?.id}
                            className="border-[1px] border-gray-50 rounded-lg p-4 flex justify-between items-center gap-2"
                        >
                            <div className="flex flex-col gap-2 text-xs">
                                <Typography
                                    variant="h4"
                                    type="b4"
                                    className="!text-black-500"
                                >
                                    {address?.addressTitle}
                                </Typography>
                                <Typography
                                    variant="p"
                                    type="b4"
                                    className="!text-gray-800 !font-normal"
                                >
                                    {[
                                        address?.addressLine1,
                                        address?.addressLine2,
                                        address?.city,
                                        address?.state,
                                        address?.zipcode,
                                        address?.country,
                                    ]
                                        .filter(Boolean)
                                        .join(', ')}
                                </Typography>
                                <p className="text-lightGray">{address?.mobileNo}</p>
                            </div>

                            <div className="flex gap-2">
                                <div
                                    className="border-[1px] border-stroke p-2 rounded-lg h-8 flex items-center cursor-pointer"
                                    onClick={() => onEdit(address)}
                                >
                                    <EditOutlined />
                                </div>
                                <div className="border-[1px] border-stroke p-2 rounded-lg h-8 flex items-center cursor-pointer">
                                    <Switch
                                        checked={address?.isdefault}
                                        onChange={() => {
                                            onToggleDefaultAddress({
                                                ...address,
                                                isdefault: !address?.isdefault,
                                            });
                                            setSelectedAddressId(address?.id);
                                        }}
                                        size="small"
                                        className="custom-black-switch "
                                        disabled={isAddressAdding || address?.isdefault}
                                    />

                                    {isAddressAdding && address?.id === selectedAddressId && (
                                        <Spinner
                                            className="!w-[20px] !h-[20px]"
                                            strokeWidth={10}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="py-10 flex flex-col justify-center items-center">
                    <div className="flex flex-col gap-2 mb-5 text-center">
                        <Typography
                            variant="h4"
                            type="b3"
                            className="font-semibold !text-black-500"
                        >
                            Add Your Shipping Address
                        </Typography>
                        <Typography
                            type="b3"
                            className="!text-gray-800 !font-normal"
                        >
                            Add your shipping address to ensure smooth and hassle-free delivery.
                        </Typography>
                    </div>
                    <div
                        className="border-[1px] border-gray-50 cursor-pointer rounded-lg py-3 px-6 flex gap-2 font-medium text-sm"
                        onClick={onAdd}
                    >
                        <Typography
                            variant="h4"
                            type="b3"
                            className="!text-black-500"
                        >
                            Add Address Now
                        </Typography>
                        <PlusOutlined />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShippingAddressCard;
