import React, { useState, useEffect } from 'react';
import { Button, Typography } from '../../common';
import { Checkbox } from 'antd';

const SelectShippingAddress = ({
    shippingAddressList,
    addressType = 'Shipping',
    onChangeAddress = () => {},
    onAddNewAddress = () => {},
}) => {
    const address = shippingAddressList?.filter((address) => address?.isdefault)?.[0] || [];

    const hasExistingAddress = address?.length !== 0;

    return (
        <>
            <div className="flex  items-center justify-between">
                <Typography
                    type="b3"
                    className="!text-black-500"
                >
                    Select {addressType} Address
                </Typography>
                <Typography
                    type="b4"
                    className="!text-black-500 !cursor-pointer underline"
                    onClick={onChangeAddress}
                >
                    Change
                </Typography>
            </div>

            {address && Object.keys(address).length > 0 && (
                <section
                    key={address.id}
                    className={`rounded-[8px] border-[1px] border-gray-50 p-[16px] flex gap-[8px] items-start`}
                >
                    <div className="flex flex-col gap-2">
                        <div className="flex justify-between">
                            <Typography
                                type="b4"
                                className="!text-gray-800 !font-normal"
                            >
                                {address.addressTitle}
                            </Typography>
                            {/* You may want to pass Checkbox as a prop or import it here */}
                            <Checkbox
                                id={address.id}
                                checked={address.isdefault}
                                className="custom-rounded-checkbox"
                            />
                        </div>
                        <Typography
                            type="b4"
                            className="!text-black-500 !font-medium"
                        >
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
                        </Typography>
                        <Typography
                            type="b4"
                            className="!text-black-500 !font-normal"
                        >
                            {address.mobileNo}
                        </Typography>
                    </div>
                </section>
            )}
            <Button
                type="secondary"
                className="w-full !py-[8px] !px-[12px] !rounded-[8px]"
                onClick={onAddNewAddress}
            >
                <Typography
                    type="b4"
                    className="!text-black-500 !font-medium text-center"
                >
                    Add a new {addressType} address
                </Typography>
            </Button>
        </>
    );
};

export default SelectShippingAddress;
