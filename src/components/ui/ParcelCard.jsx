import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { STATUS_COLOR } from '../../lib/tableConstent';
import { Progress } from 'antd';
import { useState } from 'react';
import ShipParcelPopup from '../Modals/ShipParcelPopup';
import SelectShippingPopup from '../Modals/SelectShippingPopup';
import DeleteParcelModal from '../Modals/DeleteParcelModal';
import PackageIcon from '../../assets/icons/Package.svg';
import { Checkbox, Input, Drawer, Radio, Button, Flex } from 'antd';
import {
    SearchOutlined,
    AppstoreAddOutlined,
    ArrowLeftOutlined,
    PlusOutlined,
    CloseOutlined,
    CheckOutlined,
    RightOutlined,
} from '@ant-design/icons';
import ParcelIcon from '../../assets/icons/parcel_icon.svg';
import {
    useDeleteParcelMutation,
    useLazyGetParcelByIdQuery,
} from '../../pages/MyParcels/feature/myParcelsApi';
import { errorNotification, successNotification } from '../Modals/notifications';
import fedexIcon from '../../assets/icons/fedexIcon.svg';
import { Timeline } from 'antd';
import Truck from '../../assets/icons/Truck.svg';
import Globe from '../../assets/icons/Globe.svg';
import CubeFocus from '../../assets/icons/CubeFocus.svg';
import CheckFat from '../../assets/icons/CheckFat.svg';
import Mailbox from '../../assets/icons/Mailbox.svg';
import ProductImage from '../../assets/images/ProductImage.png';
import ukFlag from '../../assets/icons/united-kingdom-flag-icon.svg';
import indiaFlag from '../../assets/icons/india-flag-icon.svg';
import chinaFlag from '../../assets/icons/china-flag-icon.svg';
import americaFlag from '../../assets/icons/united-states-flag-icon.svg';
import moment from 'moment';
import ParcelDetailCard from './ParcelDetailCard';
import { ParcelImagesModal } from '../Modals/ParcelImages';
import Label from '../common/Labels/Labels';
import updateKeyName from '../../lib/updateKeyName';
import formatDate from '../../services/helper';
import { Typography } from '../common';
import formatDateTime from '../ui/DateTime';
import KYCVerificationModal from '../Modals/KYCVerificationModal';

const ParcelCard = ({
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
    selectedParcel,
    setSelectedTab,
    userMembership, // Fresh membership data from backend API response
}) => {
    // console.log('selectedParcel', selectedParcel);

    // Use backend-provided membership info (NOT stale Redux data)
    const isPaidUser = userMembership?.isPaid ?? false;

    console.log('isPaidUser (from backend):', isPaidUser);
    console.log('userMembership (from backend):', userMembership);

    const [showParcelImageModal, setShowParcelImageModal] = useState(false);

    const parcelImages =
        parcelData?.images
            ?.filter((image) => image.label == 'Image')
            .map((item) => item.imageUrl) || [];

    console.log('parcelImages test', parcelImages);
    const [isShipParcelPopup, setIsShipParcelPopup] = useState(false);
    const [currentRemainingDays, setCurrentRemainingDays] = useState(0)
    const [isSelectShippingPopup, setIsSelectShippingPopup] = useState(false);
    const [deletePopup, setDeletePopup] = useState(false);
    const [showAllItems, setShowAllItems] = useState(false);

    // Add delete mutation
    const [deleteParcel, { isLoading: isDeleting }] = useDeleteParcelMutation();
    const [triggerGetParcelById, { data: parcel, isLoading, error }] = useLazyGetParcelByIdQuery();

    // Get item names from customs array
    const itemNames = parcelData?.customs?.map((item) => item.itemName) || [];
    const displayItems = showAllItems
        ? itemNames
        : itemNames.length > 1
        ? itemNames.slice(0, 1)
        : itemNames;
    const remainingItems = itemNames.length > 1 ? itemNames.length - 1 : 0;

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

    const countryFlag = getCountryFlag(parcelData?.warehouse?.country);

    const handleCancelShipParcel = () => {
        setIsShipParcelPopup(false);
    };

    const handleOkShipParcel = () => {
        setIsShipParcelPopup(false);
        setIsSelectShippingPopup(true);
    };

    const handleCancelSelectShipping = () => {
        // e.stopPropagation();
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

    const handleViewPackage = async (data) => {
        const res = await triggerGetParcelById(data.id);
        setConsolidating(false);
        setSelectedParcel(res?.data?.data);
    };

    // Add delete handler
    const handleDelete = async () => {
        try {
            await deleteParcel(parcelData.id).unwrap();
            successNotification('Parcel deleted successfully');
            setDeletePopup(false);
        } catch (error) {
            errorNotification(error?.data?.message || 'Failed to delete parcel');
            setDeletePopup(false);
        }
    };

    // Get remaining days from backend (no calculation on frontend)
    const remainingDays = parcelData?.remainingDays ?? null;
    
    // Calculate totalDays and percentageLeft based on storage dates from backend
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

    const [isModalOpen, setIsModalOpen] = useState(false);

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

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
                <div className="flex justify-between max-w-[100%]">
                    <div className="flex items-start flex-col w-[90%] gap-1">
                        <h3 className="text-[16px] font-semibold  text-primaryDark max-w-[100%] overflow-ellipsis clamp-1 truncate">
                            {parcelData?.storeName?.charAt(0).toUpperCase() +
                                parcelData?.storeName?.slice(1)}
                        </h3>
                        {isDispatched || isDelivered || atWareHouse ? (
                            <div className="text-[12px] font-semibold h-[18px] text-primaryDark max-w-[100%] overflow-ellipsis clamp-1 truncate">
                                #{parcelData?.parcelId}
                            </div>
                        ) : (
                            <div className="text-[12px] font-semibold h-[18px] text-primaryDark max-w-[100%] overflow-ellipsis clamp-1 truncate">
                                #{parcelData?.parcelId}
                            </div>
                        )}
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
                                                    loading="lazy"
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
                        <div className="flex justify-between gap-4 text-gray-600 w-full mb-3">
                            <div className="w-1/2 flex flex-col gap-1">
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
                            <div className="flex flex-col gap-1 ">
                                <div className="flex flex-col gap-2">
                                    <h5 className="text-xs text-lightGray">Status</h5>
                                    {/* <span
                                        className={`font-medium text-sm rounded-sm py-1 px-2 ${
                                            STATUS_COLOR[parcelData?.status] || 'bg-gray-200'
                                        } w-auto`}
                                    >
                                        {parcelData.combinedParcel?.consolidationStatus ||
                                        parcelData.status === 'pending consolidation'
                                            ? 'Processing'
                                            : parcelData.status}
                                    </span> */}

                                    {!!parcelData?.consolidationStatus ? (
                                        <Label
                                            status={parcelData?.consolidationStatus?.toLowerCase()}
                                        >
                                            {updateKeyName(parcelData?.consolidationStatus)}
                                        </Label>
                                    ) : (
                                        <Label status={parcelData?.status}>
                                            {updateKeyName(parcelData?.status)}
                                        </Label>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 ">
                                <div className="text-xs text-lightGray">Image</div>
                                <div
                                    className="text-[14px] font-semibold text-primaryDark underline cursor-pointer pt-[2px]"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowParcelImageModal(true);
                                        handleViewPackage(parcelData);
                                        // handleViewPackage(parcelData);
                                    }}
                                >
                                    View Image
                                </div>
                            </div>
                        </div>
                    )}

                    {isDelivered && (
                        <div className="w-1/2 flex flex-col gap-1.5  mb-3">
                            <div className="text-xs text-lightGray">Delivery Date</div>
                            <div className="text-[14px] font-semibold text-primaryDark mb-2">
                                {formatDateTime(parcelData?.deliveredAt) || '31 Mar, 14:00 hrs'}
                                {/* {parcelData?.deliveryDate || '31 Mar, 14:00 hrs'} */}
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
                                <button
                                    onClick={() => setIsShipParcelPopup(true)}
                                    className="flex-1 py-2 h-auto rounded-lg border-stroke border-[1px] bg-primaryDark text-xs font-medium cursor-pointer text-white"
                                >
                                    Pay Invoice
                                </button>
                            ) : (
                                <button
                                    onClick={() => handleViewPackage(parcelData)}
                                    className="flex-1 py-2 h-auto rounded-lg border-stroke border-[1px] bg-white text-xs font-medium cursor-pointer"
                                >
                                    View Package Details
                                </button>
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
                        {/*to show ship it now button: parcelData?.weight !== null, status should not be pending consolidation */}
                        {atWareHouse &&
                           (
                                <>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (data?.user?.isKycDone) {
                                                setIsViewPackage(false);
                                                setIsShipParcelPopup(true);
                                                setCurrentRemainingDays(remainingDays);
                                            } else {
                                                showModal();
                                            }
                                        }}
                                        className="flex-1 py-2 h-auto rounded-lg border-stroke border-[1px] bg-primaryDark text-xs font-medium cursor-pointer text-white"
                                    >
                                        Ship it now
                                    </button>
                                    <EditOutlined
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditParcel(parcelData);
                                        }}
                                        className="rounded-lg p-2 bg-white cursor-pointer"
                                    />
                                </>
                            )}
                    </div>

                    {atWareHouse && parcelData?.status?.toLowerCase() !== 'cancelled' && (
                        <div className="flex flex-col gap-1 mt-4">
                            {Number(remainingDays) > 0 ? (
                                <Typography
                                    type="b4"
                                    className=" !font-normal"
                                >
                                    Remaining Free Storage
                                </Typography>
                            ) : (
                                <Typography
                                    type="b4"
                                    className="!text-red-100 !font-normal"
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
                                        </span>
                                        {totalDays} days left
                                    </div>
                                )}
                            />
                        </div>
                    )}
                </div>
            </ParcelDetailCard>
            {/* Modals */}
            <ShipParcelPopup
                handleCancel={() => {
                    handleCancelShipParcel();
                }}
                setCombineParcels={setCombineParcels}
                handleOk={handleOkShipParcel}
                isModalOpen={isShipParcelPopup}
                currentRemainingDays={currentRemainingDays}
            />
            {isSelectShippingPopup && (
                <SelectShippingPopup
                    handleCancel={handleCancelSelectShipping}
                    handleOk={handleOkSelectShipping}
                    isModalOpen={isSelectShippingPopup}
                    parcelId={parcelData?.id}
                    orderType={'PARCEL'}
                    parcelData={parcelData}
                    setSelectedTab={setSelectedTab}
                    currentRemainingDays={currentRemainingDays}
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

export default ParcelCard;
