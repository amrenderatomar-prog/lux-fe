import ParcelDetailCard from '../ui/ParcelDetailCard';
import ukFlag from '../../assets/icons/united-kingdom-flag-icon.svg';
import indiaFlag from '../../assets/icons/india-flag-icon.svg';
import chinaFlag from '../../assets/icons/china-flag-icon.svg';
import americaFlag from '../../assets/icons/united-states-flag-icon.svg';
import { useState } from 'react';
import ParcelIcon from '../../assets/icons/parcel_icon.svg';
import { STATUS_COLOR } from '../../lib/tableConstent';
import { Button, Typography } from '../common';
import ShipParcelPopup from '../Modals/ShipParcelPopup';

export function DashboardIncomingParcelCard({
    parcelData,
    isDispatched,
    isDelivered,
    atWareHouse,
    setCombineParcels,
    onShipitNowClick,
    className,
}) {
    const [showAllItems, setShowAllItems] = useState(false);
    console.log("ParcelInfo", parcelData);

    const getCountryFlag = (country) => {
        switch (country?.toUpperCase()) {
            case 'UNITED KINGDOM':
                return ukFlag;
            case 'UNITED STATES':
                return americaFlag;
            case 'INDIA':
                return indiaFlag;
            case 'CHINA':
                return chinaFlag;
            default:
                return null;
        }
    };
    const countryFlag = getCountryFlag(parcelData?.warehouse?.country);
    const itemNames = parcelData?.customs?.map((item) => item.itemName) || [];
    const displayItems = showAllItems
        ? itemNames
        : itemNames.length > 1
            ? itemNames.slice(0, 1)
            : itemNames;
    const remainingItems = itemNames.length > 1 ? itemNames.length - 1 : 0;

    return (
        <ParcelDetailCard className={className}>
            <div className="flex justify-between max-w-[100%] h-full">
                <div className="flex items-start flex-col w-[90%] gap-1">
                    <h3 className="text-[16px] font-semibold  text-primaryDark max-w-[100%] overflow-ellipsis clamp-1 truncate">
                        {parcelData?.storeName?.charAt(0).toUpperCase() +
                            parcelData?.storeName?.slice(1)}
                    </h3>

                    <div className="text-[12px] font-semibold h-[18px] text-primaryDark max-w-[100%] overflow-ellipsis clamp-1 truncate">
                        #{parcelData?.parcelId ? parcelData?.parcelId : parcelData?.combinedParcelId}
                    </div>
                </div>
                <div className="max-w-[10%]">
                    {countryFlag && (
                        <img
                            src={countryFlag}
                            alt="country flag"
                            className="w-6 h-4.5 object-cover"
                        />
                    )}
                </div>
            </div>

            {/* Main content section */}
            <div>
                {!isDelivered && !isDispatched && !atWareHouse && (
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="flex flex-col gap-2 w-full">
                                {displayItems.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-2 max-w-full"
                                    >
                                        <div className="bg-white p-2 rounded-lg flex-shrink-0">
                                            <img
                                                src={ParcelIcon}
                                                alt="parcel"
                                                className="w-4 h-4"
                                            />
                                        </div>
                                        <span className="text-[16px] font-semibold  whitespace-pre-line break-words break-all w-full block">
                                            {item?.charAt(0).toUpperCase() + item?.slice(1)}
                                        </span>
                                    </div>
                                ))}

                                {!showAllItems && remainingItems > 0 && (
                                    <div
                                        className="flex items-center gap-2 text-lightGray cursor-pointer hover:text-primaryDark"
                                        onClick={() => setShowAllItems(true)}
                                    >
                                        <div className="bg-white p-2 rounded-lg">
                                            <img
                                                src={ParcelIcon}
                                                alt="parcel"
                                                className="w-4 h-4"
                                            />
                                        </div>
                                        <span className="text-sm text-black font-bold ml-2">
                                            +{remainingItems} more
                                        </span>
                                    </div>
                                )}
                                {showAllItems && (
                                    <div
                                        className="flex items-center gap-2 text-lightGray cursor-pointer hover:text-primaryDark"
                                        onClick={() => setShowAllItems(false)}
                                    >
                                        <div className="bg-white p-2 rounded-lg">
                                            <img
                                                src={ParcelIcon}
                                                alt="parcel"
                                                className="w-4 h-4"
                                            />
                                        </div>
                                        <span className="text-sm text-black font-bold ml-2">
                                            Show less
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* {isDispatched && (
                    <div className="flex justify-between gap-4 text-gray-600 w-full mb-3">
                        <div className="w-1/2 flex flex-col gap-1">
                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Status</h5>
                                <h4
                                    className={`font-medium text-[14px] rounded-sm py-1 px-2 ${
                                        STATUS_COLOR[parcelData?.status] || 'bg-gray-200'
                                    } w-full break-words`}
                                >
                                    {parcelData?.status}
                                </h4>
                            </div>
                        </div>
                        <div className="flex items-end justify-center flex-col gap-1">
                            <div className="text-xs text-lightGray">Expected Delivery Date</div>
                            <div className="text-sm font-semibold text-primaryDark">
                                31 Mar, 2025
                            </div>
                        </div>
                    </div>
                )} */}

                {/* {atWareHouse && (
                    <div className="flex justify-between items-center text-gray-600 w-full mb-3">
                        <div className="flex flex-col gap-1 ">
                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Status</h5>
                                <span
                                    className={`font-medium text-sm rounded-sm py-1 px-2 ${
                                        STATUS_COLOR[parcelData?.status] || 'bg-gray-200'
                                    } w-auto`}
                                >
                                    {parcelData.combinedParcel?.consolidationStatus || parcelData.status}{' '}
                                </span>
                                
                            </div>
                        </div>
                        <div className="flex flex-col gap-1 ">
                            <div className="text-xs text-lightGray">Image</div>
                            <div
                                className="text-[14px] font-semibold text-primaryDark underline cursor-pointer pt-[8px]"
                                onClick={() => handleViewPackage(parcelData)}
                            >
                                View Image
                            </div>
                        </div>
                    </div>
                )} */}

                {isDelivered && (
                    <div className="w-1/2 flex flex-col gap-1.5  mb-3">
                        <div className="text-xs text-lightGray">Delivery Date</div>
                        <div className="text-[14px] font-semibold text-primaryDark mb-2">  
                            {parcelData?.deliveryDate || '31 Mar, 14:00 hrs'}
                        </div>
                    </div>
                )}

                {(isDelivered || isDispatched || atWareHouse) && (
                    <div className="flex items-center justify-between">
                        <div className="flex items-center justify-between w-full gap-2">
                            <div className="flex flex-col gap-2 w-full">
                                {displayItems.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-2 max-w-full"
                                    >
                                        <div className="bg-white p-2 rounded-lg flex-shrink-0">
                                            <img
                                                src={ParcelIcon}
                                                alt="parcel"
                                                className="w-4 h-4"
                                            />
                                        </div>
                                        <span className="text-[16px] font-semibold whitespace-pre-line break-words break-all w-full block">
                                            {item?.charAt(0).toUpperCase() + item?.slice(1)}
                                        </span>
                                    </div>
                                ))}

                                {!showAllItems && remainingItems > 0 && (
                                    <div
                                        className="flex items-center gap-2 text-lightGray cursor-pointer hover:text-primaryDark"
                                        onClick={() => setShowAllItems(true)}
                                    >
                                        <div className="bg-white p-2 rounded-lg">
                                            <img
                                                src={ParcelIcon}
                                                alt="parcel"
                                                className="w-4 h-4"
                                            />
                                        </div>
                                        <span className="text-sm text-black font-bold ml-2">
                                            +{remainingItems} more
                                        </span>
                                    </div>
                                )}
                                {showAllItems && (
                                    <div
                                        className="flex items-center gap-2 text-lightGray cursor-pointer hover:text-primaryDark"
                                        onClick={() => setShowAllItems(false)}
                                    >
                                        <div className="bg-white p-2 rounded-lg">
                                            <img
                                                src={ParcelIcon}
                                                alt="parcel"
                                                className="w-4 h-4"
                                            />
                                        </div>
                                        <span className="text-sm text-black font-bold ml-2">
                                            Show less
                                        </span>
                                    </div>
                                )}
                            </div>
                            {atWareHouse && (
                                <Button className="w-24 h-8">
                                    <Typography
                                        variant="span"
                                        type="b4"
                                        className="!text-white !font-normal"
                                        onClick={onShipitNowClick}
                                    >
                                        Ship it
                                    </Typography>
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </ParcelDetailCard>
    );
}
