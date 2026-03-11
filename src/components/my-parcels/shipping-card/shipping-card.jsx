import React, {useState} from 'react';
import { Typography } from '../../common';
import fedexIcon from '../../../assets/icons/SHIPMATIC-3.png';
import { Checkbox } from 'antd';
import { RadioButton } from '../../common/RadioButton/RadioButton';
import getMembershipDiscount from '../../../lib/getMembershipDiscount';


// const price = isUserFromIndia ? option.priceINR
const ShippingCard = ({
    option,
    selectedShippingOption,
    selectedOptionDetails,
    onSelect,
    isUserFromIndia,
    hasMembership,
}) => {
    const price = isUserFromIndia ? option.priceINR : option.priceUSD
    console.log('optionoption', option);
    return (
        <div
            onClick={onSelect}
            className={`cursor-pointer rounded-[8px] border-[1px] p-[16px] flex flex-col gap-[16px] ${
                option.id === selectedShippingOption
                    ? 'border-black-500 shadow-sm'
                    : 'border-none bg-gray-100'
            }`}
            key={option.id}
        >
            <div className="w-full flex items-center justify-between">
                <Typography
                    type="b2"
                    className="!text-black-500"
                >
                    {option.carrier ?? 'Shipmatic'}
                </Typography>
                <div className="h-[24px] w-[74px]">
                    {option.carrier === null && (
                        <img
                            src={fedexIcon}
                            alt={selectedOptionDetails?.carrier}
                            className="h-[24px] w-[74px] object-contain"
                        />
                    )}
                </div>
            </div>
            <div className="grid grid-cols-3">
                <div className="col-span-1 flex flex-col gap-1">
                    <Typography
                        type="b4"
                        className="!text-gray-800 !font-normal"
                    >
                        Estimated Delivery Time
                    </Typography>
                    <Typography
                        type="b3"
                        className="!text-black-500"
                    >
                        3-10 Business Days
                    </Typography>
                </div>
                <div className="col-span-1 flex flex-col gap-1">
                    <Typography
                        type="b4"
                        className="!text-gray-800 !font-normal"
                    >
                        Service Type
                    </Typography>
                    <Typography
                        type="b3"
                        className="!text-black-500"
                    >
                        Express
                    </Typography>
                </div>
                <div className="col-span-1 flex flex-col gap-1">
                    <Typography
                        type="b4"
                        className="!text-gray-800 !font-normal"
                    >
                        Shipping Cost
                    </Typography>
                    
                    <Typography
                        type="b3"
                        className="!text-black-500"
                    >
                        {isUserFromIndia ? '₹' : '$'}

                        {Number(price).toFixed(2)}
                    </Typography>
                </div>
            </div>
            <div className="w-full flex justify-end">
                <div
                    className={`rounded-[8px] py-[8px] px-[12px] flex items-center gap-[4px] ${
                        option.id === selectedShippingOption
                            ? 'bg-primaryDark'
                            : 'border-[1px] border-stroke bg-white '
                    }`}
                >
                    <Typography
                        type="b4"
                        className={`!font-medium ${
                            option.id === selectedShippingOption ? '!text-white' : '!text-black-500'
                        } `}
                    >
                        Select
                    </Typography>
                    <RadioButton
                        checked={option.id === selectedShippingOption}
                        variant="secondary"
                    />
                    {/* <Checkbox
                        checked={option.id === selectedShippingOption}
                        className="custom-rounded-checkbox"
                    /> */}
                </div>
            </div>
        </div>
    );
};

export default ShippingCard;
