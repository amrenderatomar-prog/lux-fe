import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { STATUS_COLOR } from '../../lib/tableConstent';
import { Progress } from 'antd';
import { useState } from 'react';
import SelectShippingPopup from '../Modals/SelectShippingPopup';
import DeleteParcelModal from '../Modals/DeleteParcelModal';
import ParcelIcon from '../../assets/icons/parcel_icon.svg';
import {
    useDeleteParcelMutation,
    useLazyGetParcelByIdQuery,
    useGetCombineParcelByIdQuery,
    useLazyGetCombineParcelByIdQuery,
} from '../../pages/MyParcels/feature/myParcelsApi';
import { errorNotification, successNotification } from '../Modals/notifications';

import ukFlag from '../../assets/icons/united-kingdom-flag-icon.svg';
import indiaFlag from '../../assets/icons/india-flag-icon.svg';
import chinaFlag from '../../assets/icons/china-flag-icon.svg';
import americaFlag from '../../assets/icons/united-states-flag-icon.svg';
import { SuccessModal } from './SuccessModal';
import ParcelDetailCard from './ParcelDetailCard';
import { Button, Typography } from '../common';
import { ParcelImagesModal } from '../Modals/ParcelImages';
import Label from '../common/Labels/Labels';
import updateKeyName from '../../lib/updateKeyName';
import formatDate from '../../services/helper';
import KYCVerificationModal from '../Modals/KYCVerificationModal';

const ConsolidatingParcelCard = ({
    setIsViewPackage,
    isDelivered,
    isDispatched,
    atWareHouse,
    setCombineParcels,
    parcelData,
    setSelectedParcel,
    handleEditParcel,
    setConsolidating,
    data,
    selectedParcel = [],
    setSelectedTab,
    userMembership, // Fresh membership data from backend API response
}) => {
    console.log('consolidated parel Data', data);

    const { userDetails } = useSelector((state) => state.user);

    const getCountryName = parcelData?.parcels[0]?.warehouse?.country;

    // Use backend-provided membership info (NOT stale Redux data)
    const isPaidUser = userMembership?.isPaid ?? false;

    const parcelImages = [
        ...(parcelData?.images
            ?.filter((image) => image.label === 'Image')
            .map((img) => img.imageUrl) || []),
        ...(parcelData?.parcels || []).flatMap(
            (parcel) =>
                parcel.images?.filter((img) => img.label === 'Image').map((img) => img.imageUrl) ||
                [],
        ),
    ];
    console.log('-------------------------------------------------', parcelData);

    const [showParcelImageModal, setShowParcelImageModal] = useState(false);

    const [isShipParcelPopup, setIsShipParcelPopup] = useState(false);
    const [isSelectShippingPopup, setIsSelectShippingPopup] = useState(false);
    const [deletePopup, setDeletePopup] = useState(false);
    const [showAllItems, setShowAllItems] = useState(false);

    const [isPaymentSuccess, setIsPaymentSuccess] = useState(false);

    // Add delete mutation
    const [deleteParcel, { isLoading: isDeleting }] = useDeleteParcelMutation();
    const [triggerGetParcelById, { data: parcel, isLoading, error }] = useLazyGetParcelByIdQuery();
    // const [
    //     triggerGetCombineParcelById,
    //     { data: combineParcel, isLoading: isCombineParcelLoading, error: combineParcelError },
    // ] = useGetCombineParcelByIdQuery();

    const [
        getCombineParcelById,
        { data: combineParcel, isLoading: isCombineParcelLoading, error: combineParcelError },
    ] = useLazyGetCombineParcelByIdQuery();

    console.log('getCombineParcelById', combineParcel);

    const itemsInParcel = parcelData?.parcels?.map((parcel) => parcel.customs).flat();
    // Get item names from customs array
    const itemNames = itemsInParcel?.map((item) => item.itemName) || [];

    const displayItems = showAllItems
        ? itemNames
        : itemNames.length > 2
        ? itemNames.slice(0, 1)
        : itemNames;
    const remainingItems = itemNames.length > 3 ? itemNames.length - 2 : 0;

    // Get flag based on warehouse country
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

    const countryFlag = getCountryFlag(getCountryName);

    const handleCancelShipParcel = () => {
        setIsShipParcelPopup(false);
    };

    const handleOkShipParcel = () => {
        setIsShipParcelPopup(false);
        setIsSelectShippingPopup(true);
    };

    const handleCancelSelectShipping = () => {
        setIsSelectShippingPopup(false);
    };

    const handleOkSelectShipping = () => {
        setIsSelectShippingPopup(false);
    };

    const handleCancelDelete = () => {
        setDeletePopup(false);
    };

    const handleOkDelete = () => {
        setDeletePopup(false);
    };

    // const remainingStorage = daysLeft(parcelData?.storageStartDate, parcelData?.storageEndDate);

    const [isModalOpen, setIsModalOpen] = useState(false);

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    const handleViewPackage = async (data) => {
        const res = await getCombineParcelById(data.id);
        setConsolidating(true);
        setSelectedParcel(res?.data?.data);
    };

    // Add delete handler
    const handleDelete = async () => {
        try {
            await deleteParcel(data?.combinedParcel?.id).unwrap();
            successNotification('Parcel deleted successfully');
            setDeletePopup(false);
        } catch (error) {
            errorNotification(error?.data?.message || 'Failed to delete parcel');
            setDeletePopup(false);
        }
    };
    //
    // Use backend-provided remainingDays instead of calculating
    const remainingDays = parcelData?.remainingDays ?? null;
    
    // Calculate totalDays and percentageLeft based on storage dates
    let totalDays = 15; // Default
    let percentageLeft = 0;
    
    if (parcelData?.storageStartDate && parcelData?.storageEndDate) {
        const start = new Date(parcelData.storageStartDate);
        const end = new Date(parcelData.storageEndDate);
        totalDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));
        
        if (remainingDays !== null && totalDays > 0) {
            percentageLeft = Math.max(0, Math.round((remainingDays / totalDays) * 100));
        }
    }

    return (
        <>
            <KYCVerificationModal
                isModalOpen={isModalOpen}
                handleCancel={handleCancel}
            />
            <ParcelDetailCard
                onClick={(e) => {
                    setIsViewPackage(true);
                    handleViewPackage(parcelData);
                    e.stopPropagation();
                }}
            >
                {/* Top section: Logo, title, flag */}
                <div className="flex flex-col gap-1">
                    <div className="flex justify-between max-w-[100%] items-center">
                        <div className="flex flex-row items-center gap-3">
                            <img
                                src={ParcelIcon}
                                alt="parcel"
                                className="w-4 h-4"
                            />

                            <h3 className="text-base font-semibold text-black max-w-[100%] overflow-ellipsis clamp-1 truncate ">
                                Consolidated Parcel
                            </h3>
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
                    <span className="text-[12px]  font-semibold text-primaryDark max-w-[100%] overflow-ellipsis clamp-1 truncate">
                        #{parcelData?.combinedParcelId}
                    </span>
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
                                            className="flex items-start gap-2"
                                        >
                                            <div className="bg-white p-2 rounded-lg flex items-center justify-center">
                                                <img
                                                    src={ParcelIcon}
                                                    alt="parcel"
                                                    className="w-4 h-4"
                                                />
                                            </div>
                                            <span className="text-sm font-semibold whitespace-pre-wrap break-all max-w-[calc(100%-2rem)]">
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

                    {isDispatched && (
                        <div className="flex justify-between text-gray-600 w-full mb-3 ">
                            <div className="w-1/2 flex flex-col gap-1 ">
                                <div className="flex flex-col gap-2">
                                    <h5 className="text-xs text-lightGray">Status</h5>
                                    <Label status={parcelData?.shipmentStatus?.toLowerCase()}>
                                        {updateKeyName(parcelData?.shipmentStatus?.toLowerCase())}
                                    </Label>
                                </div>
                            </div>
                            <div className="w-1/2 flex flex-col gap-1 flex items-end">
                                <div>
                                    <div className="text-xs text-lightGray">Created At</div>
                                    <div className="text-sm font-semibold text-primaryDark mt-[10px]">
                                        {formatDate(parcelData?.createdAt)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {atWareHouse && (
                        <div className="flex justify-between items-center text-gray-600 w-full mb-3">
                            <div className="flex flex-col gap-1">
                                <div className="flex flex-col gap-2">
                                    <h5 className="text-xs text-lightGray">Status</h5>
                                    {/* <span
                                        className={`font-medium text-sm rounded-sm py-1 px-2 ${
                                            STATUS_COLOR[parcelData?.status] || 'bg-gray-200'
                                        } w-auto`}
                                    >
                                        {parcelData.consolidationStatus}
                                    </span> */}
                                    <Label status={parcelData?.consolidationStatus?.toLowerCase()}>
                                        {updateKeyName(parcelData?.consolidationStatus)}
                                    </Label>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1">
                                <div className="text-xs text-lightGray">Image</div>
                                <div
                                    className="text-sm font-semibold text-primaryDark underline cursor-pointer pt-[4px]"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowParcelImageModal(true);
                                        handleViewPackage(parcelData);
                                    }}
                                >
                                    View Image
                                </div>
                            </div>
                        </div>
                    )}

                    {isDelivered && (
                        <div className="w-1/2 flex flex-col gap-1">
                            <div className="text-xs text-lightGray">Delivery Date</div>
                            <div className="text-sm font-semibold text-primaryDark mb-2">
                                {formatDate(parcelData?.updatedAt)}
                            </div>
                        </div>
                    )}

                    {(isDelivered || isDispatched || atWareHouse) && (
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="flex flex-col gap-2 w-full">
                                    {displayItems.map((item, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center gap-2"
                                        >
                                            <div className="bg-white p-2 rounded-lg flex items-center justify-center">
                                                <img
                                                    src={ParcelIcon}
                                                    alt="parcel"
                                                    className="w-4 h-4"
                                                />
                                            </div>
                                            <span className="text-sm font-semibold whitespace-pre-wrap break-all max-w-[calc(100%-2rem)]">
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
                                                +{remainingItems + 1} more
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
                </div>

                {/* Bottom section */}
                <div className="mt-auto">
                    <hr className="border-stroke mb-4" />

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between gap-2">
                        {!atWareHouse &&
                            (isDispatched && parcelData?.status === 'Shipped' ? (
                                <Button
                                    onClick={() => setIsShipParcelPopup(true)}
                                    className="flex-1 py-2 h-auto rounded-lg border-stroke border-[1px] bg-primaryDark text-xs font-medium cursor-pointer text-white"
                                >
                                    Pay Invoice
                                </Button>
                            ) : (
                                <Button
                                    type="secondary"
                                    onClick={() => handleViewPackage(parcelData)}
                                    className="flex-1 py-2 h-auto rounded-lg border-stroke border-[1px] bg-white text-xs font-medium cursor-pointer !text-black-500"
                                >
                                    View Package Details
                                </Button>
                            ))}

                        {!isDelivered && !isDispatched && !atWareHouse && (
                            <>
                                <EditOutlined
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleEditParcel(parcelData);
                                    }}
                                    className="rounded-lg p-2 bg-white cursor-pointer"
                                />
                                <DeleteOutlined
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setDeletePopup(true);
                                    }}
                                    className="rounded-lg p-2 bg-white cursor-pointer"
                                />
                            </>
                        )}

                        {atWareHouse &&
                            parcelData?.consolidationStatus !== 'pending consolidation' && (
                                <>
                                    <Button
                                        type="primary"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (userDetails?.isKycDone) {
                                                setIsSelectShippingPopup(true);
                                                setCurrentRemainingDays(remainingDays);
                                            } else {
                                                showModal();
                                            }
                                        }}
                                        className="flex-1 py-2 h-auto rounded-lg border-stroke border-[1px] bg-primaryDark text-xs font-medium cursor-pointer text-white"
                                    >
                                        Ship it now
                                    </Button>

                                    {parcelData?.consolidationStatus !== 'consolidate' && (
                                        <EditOutlined
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleEditParcel(parcelData);
                                            }}
                                            className="rounded-lg p-2 bg-white cursor-pointer"
                                        />
                                    )}
                                </>
                            )}
                    </div>

                    {atWareHouse && (
                        <div className="flex flex-col gap-1 mt-4">
                            {/* Show different content based on consolidation status */}
                            {parcelData?.consolidationStatus === 'consolidate' ? (
                                <>
                                    {/* Show averaged storage dates after admin approval */}
                                    {Number(remainingDays) > 0 ? (
                                        <Typography
                                            type="b4"
                                            className=" !font-normal"
                                        >
                                            Remaining Free Storage (Averaged)
                                        </Typography>
                                    ) : (
                                        <Typography
                                            type="b4"
                                            className="!text-red-100  !font-normal "
                                        >
                                            Free Storage Expired
                                        </Typography>
                                    )}
                                    <Progress
                                        percent={percentageLeft}
                                        strokeColor="#1f2223"
                                        strokeLinecap="round"
                                        format={() => (
                                            <div className="text-xs text-lightGray">
                                                <span className="text-sm font-semibold text-primaryDark">
                                                    {remainingDays} /
                                                </span>{' '}
                                                {totalDays} days left
                                            </div>
                                        )}
                                    />
                                </>
                            ) : (
                                <>
                                    {/* Show pending message before admin approval */}
                                    <Typography
                                        type="b4"
                                        className="!text-orange-500 !font-medium"
                                    >
                                        ⏳ Combine Request Pending Admin Approval
                                    </Typography>
                                    <Typography
                                        type="b5"
                                        className="!text-gray-600 !font-normal mt-1"
                                    >
                                        Individual parcel expiry dates apply until consolidated
                                    </Typography>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Modals */}
                {/* <ShipParcelPopup
        handleCancel={handleCancelShipParcel}
        setCombineParcels={setCombineParcels}
        handleOk={handleOkShipParcel}
        isModalOpen={isShipParcelPopup}
      /> */}
            </ParcelDetailCard>
            {isSelectShippingPopup && (
                <SelectShippingPopup
                    handleCancel={handleCancelSelectShipping}
                    handleOk={handleOkSelectShipping}
                    isModalOpen={isSelectShippingPopup}
                    parcelId={parcelData?.id}
                    orderType={'COMBINED'}
                    onClose={() => {
                        setIsSelectShippingPopup(false);
                        setIsPaymentSuccess(true);
                        setTimeout(() => {
                            setIsPaymentSuccess(false);
                        }, 500);
                    }}
                    parcelData={parcelData}
                    setSelectedTab={setSelectedTab}
                    chargeableWeight={combineParcel?.data?.chargeableWeight}
                />
            )}
            {isPaymentSuccess && (
                <SuccessModal
                    open={isPaymentSuccess}
                    title="Payment Successful!"
                    onCancel={() => setIsPaymentSuccess(false)}
                    description="Redirecting you to the dashboard..."
                />
            )}
            <DeleteParcelModal
                isModalOpen={deletePopup}
                handleCancel={handleCancelDelete}
                handleOk={handleDelete}
                loading={isDeleting}
            />
            <ParcelImagesModal
                isOpen={showParcelImageModal}
                onClose={() => setShowParcelImageModal(false)}
                images={parcelImages}
                isPremium={isPaidUser}
            />
        </>
    );
};

export default ConsolidatingParcelCard;
