import { CloseOutlined, GlobalOutlined, RightOutlined } from '@ant-design/icons';
import fedexIcon from '../../assets/icons/fedexIcon.svg';
import { Timeline, Tooltip } from 'antd';
import Truck from '../../assets/icons/Truck.svg';
import PackageIcon from '../../assets/icons/Package.svg';
import Globle from '../../assets/icons/parcel-management/globle.svg';
import Home from '../../assets/icons/Home-user.svg';
import CubeFocus from '../../assets/icons/CubeFocus.svg';
import Mailbox from '../../assets/icons/dashboard/Mailbox.svg';
import BuildingOffice from '../../assets/icons/parcel-box/BuildingOffice.svg';
import { useDeleteParcelMutation } from '../../pages/MyParcels/feature/myParcelsApi';
import {
    useGetCombinedParcelLogsQuery,
    useGetParcelLogsQuery,
} from '../../pages/parcelManagement/feature/parcelApi';
import { errorNotification, successNotification } from '../../components/Modals/notifications';
import { useState } from 'react';
import DeleteParcelModal from '../../components/Modals/DeleteParcelModal';
import Label from '../../components/common/Labels/Labels';
import updateKeyName from '../../lib/updateKeyName';
import ParcelImage from './ParcelImage';
import Tick from '../../assets/icons/tick/tick';
import { i } from 'framer-motion/client';
import Garage from '../../assets/icons/Garage.svg';

const ViewPackageDetail = ({
    setIsViewPackage,
    isDelivered,
    isDispatched,
    atWareHouse,
    selectedParcel,
    isConsolidate,
    handleEditParcel,
    setIsAddParcelPopup,
    isIncoming,
    setDisableEditItem,
    disableEditItem,
}) => {
    console.log('isConsolidate', isConsolidate, selectedParcel);
    const [selectedLog, setSelectedLog] = useState(null);
    const [isLogOpen, setIsLogOpen] = useState(false);
    const [deletePopup, setDeletePopup] = useState(false);
    const [deleteParcel, { isLoading: isDeleting }] = useDeleteParcelMutation();

    const isUserFromIndia = selectedParcel?.user?.phoneCode.trim() === '+91';

    const parcelImages = [
        ...(selectedParcel?.images?.filter((image) => image.label === 'Image') || []),
        ...(selectedParcel?.parcels || []).flatMap(
            (parcel) => parcel.images?.filter((img) => img.label === 'Image') || [],
        ),
    ];

    const handleOpenDelete = () => setDeletePopup(true);
    const handleCancelDelete = () => setDeletePopup(false);

    const handleOpenLog = (log) => {
        setSelectedLog(log);
        setIsLogOpen(true);
    };

    const handleCloseLog = () => {
        setIsLogOpen(false);
        setSelectedLog(null);
    };

    // Fetch parcel logs data
    const {
        data: parcelLogsData,
        isLoading: isParcelLogsLoading,
        error: parcelLogsError,
    } = useGetParcelLogsQuery(
        { parcelId: selectedParcel?.id },
        { skip: !selectedParcel?.id || isConsolidate, refetchOnMountOrArgChange: true },
    );

    const {
        data: combinedLogsData,
        isLoading: isCombineLogsLoading,
        error: combineParcelLogError,
        refetch: refetchCombinedLogs,
    } = useGetCombinedParcelLogsQuery(
        { combinedParcelId: selectedParcel?.id },
        { skip: !selectedParcel?.id || !isConsolidate, refetchOnMountOrArgChange: true },
    );

    const logs = isConsolidate ? combinedLogsData : parcelLogsData;

    // Helper function to format date
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const onClickDiscard = () => {
        setIsViewPackage(false);
    };
    const handleDelete = async () => {
        try {
            await deleteParcel(selectedParcel.id).unwrap();
            successNotification('Parcel deleted successfully');
        } catch (err) {
            errorNotification(err?.data?.message || 'Failed to delete parcel');
        } finally {
            setDeletePopup(false);
            setIsViewPackage(false);
        }
    };

    const onClickEdit = () => {
        handleEditParcel(selectedParcel);
        setIsViewPackage(false);
    };
    const getIconForEvent = (text) => {
        switch (text.toLowerCase()) {
            case 'at warehouse':
                return Garage;
            case 'dispatched from warehouse':
                return Truck;
            case 'in-transit':
                return Globle; 
            case 'received at local facility':
                return BuildingOffice; 
            case 'at customs':
                return CubeFocus; 
            case 'out for delivery':
                return Mailbox; 
            case 'forwarded for delivery':
                return Mailbox;
            default:
                return Truck; 
        }
    };

    return (
        <>
            <div className="px-6 max-sm:px-4 overflow-y-scroll relative">
                <div className="flex justify-between gap-3 pb-3 border-b-[1px] border-stroke sticky z-30 top-0 bg-white">
                    <h4 className="font-semibold">
                        {isConsolidate ? 'Consolidated Parcel' : 'Parcel Details'}
                    </h4>
                    <CloseOutlined onClick={() => setIsViewPackage(false)} />
                </div>
                <div className="border-b-[1px] border-stroke flex flex-col gap-4 py-4 ">
                    {isConsolidate ? (
                        <>
                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Consolidation ID</h5>
                                <h4 className="font-medium">{selectedParcel?.combinedParcelId}</h4>
                            </div>
                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Status</h5>
                                {/* <h4
                                    className={`font-medium text-sm rounded-sm py-1 px-2 ${
                                        STATUS_COLOR[selectedParcel?.status]
                                    } w-max`}
                                >
                                    {selectedParcel?.status}
                                </h4> */}

                                {isDispatched || isDelivered ? (
                                    <Label status={selectedParcel?.shipmentStatus?.toLowerCase()}>
                                        {updateKeyName(
                                            selectedParcel?.shipmentStatus?.toLowerCase(),
                                        )}
                                    </Label>
                                ) : (
                                    <Label
                                        status={selectedParcel?.consolidationStatus.toLowerCase()}
                                    >
                                        {updateKeyName(selectedParcel?.consolidationStatus)}
                                    </Label>
                                )}
                            </div>

                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Weight</h5>
                                <h4 className="font-medium">{selectedParcel?.chargeableWeight ?? selectedParcel?.actualWeight} (Kg)</h4>
                            </div>
                            {selectedParcel?.trackingNumber && (
                                <div className="flex flex-col gap-2 max-w[50%]">
                                    <h5 className="text-xs text-lightGray">Tracking Number</h5>

                                    <h4
                                        className="font-medium "
                                        style={{
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        {selectedParcel?.trackingNumber}
                                    </h4>
                                </div>
                            )}

                            {selectedParcel?.parcels?.length > 1 && (
                                <div className="flex flex-col gap-2">
                                    <h5 className="text-xs text-lightGray">Consolidated Parcels</h5>
                                    <h4 className="font-medium">
                                        {selectedParcel?.parcels?.length}
                                    </h4>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Store Name</h5>
                                <h4 className="font-medium">{selectedParcel?.storeName}</h4>
                            </div>
                            <div className="flex flex-col gap-2 max-w[50%]">
                                <h5 className="text-xs text-lightGray">Tracking Number</h5>

                                {isDispatched || isDelivered ? (
                                    <h4
                                        className="font-medium "
                                        style={{
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        {selectedParcel?.trackingNumber}
                                    </h4>
                                ) : (
                                    <h4
                                        className="font-medium "
                                        style={{
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        {selectedParcel?.trackingNumber}
                                    </h4>
                                )}
                            </div>
                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Status</h5>

                                {selectedParcel?.combinedParcel !== null ? (
                                    <Label
                                        status={selectedParcel?.combinedParcel?.consolidationStatus?.toLowerCase()}
                                    >
                                        {updateKeyName(
                                            selectedParcel?.combinedParcel?.consolidationStatus?.toLowerCase(),
                                        )}
                                    </Label>
                                ) : isDispatched ? (
                                    <Label status={selectedParcel?.shipmentStatus?.toLowerCase()}>
                                        {updateKeyName(
                                            selectedParcel?.shipmentStatus?.toLowerCase(),
                                        )}
                                    </Label>
                                ) : (
                                    <Label status={selectedParcel?.status}>
                                        {updateKeyName(selectedParcel?.status)}
                                    </Label>
                                )}
                            </div>
                            {!isIncoming && <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Weight</h5>
                                <h4 className="font-medium">{selectedParcel?.weight ?? '-'} kg</h4>
                            </div>}
                        </>
                    )}
                    {(isDispatched || isDelivered) && (
                        <>
                            {/* <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Created At</h5>
                                <h4 className="font-medium">
                                    {formatDate(selectedParcel?.createdAt)}{' '}
                                </h4>
                            </div> */}
                            <div className="flex flex-col gap-2">
                                <h5 className="text-xs text-lightGray">Carrier</h5>
                                {/* <img src={fedexIcon} alt="fedx" className="w-20" /> */}
                                <h4 className="font-medium">{selectedParcel?.carrier}</h4>
                            </div>
                        </>
                    )}
                </div>
                <div className="mb-4">
                    {
                        <>
                            {isConsolidate ? (
                                <div>
                                    {selectedParcel?.parcels?.map((parcel, index) => (
                                        <>
                                            <div
                                                className="flex flex-col gap-1 my-2 align-centre bg-red"
                                                key={index}
                                            >
                                                <h6 className="text-lightGray text-xs ">
                                                    Parcel {index + 1}
                                                </h6>
                                                <h6 className="text-black text-sm  ">
                                                    {parcel?.storeName}
                                                </h6>
                                            </div>
                                            <div className="flex flex-col gap-2 mb-4">
                                                {parcel?.customs?.map((item, index) => (
                                                    <div
                                                        className="flex gap-4 items-center"
                                                        key={index}
                                                    >
                                                        <div className="bg-white p-2 rounded-lg flex-shrink-0">
                                                            <img
                                                                src={PackageIcon}
                                                                alt="Package"
                                                                className="w-4 h-4"
                                                            />
                                                        </div>
                                                        <h4 className="font-semibold text-sm break-words whitespace-normal max-w-[220px]">
                                                            {item.itemName}
                                                        </h4>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    ))}
                                </div>
                            ) : (
                                <div>
                                    <div className="flex flex-row justify-between align-centre bg-red">
                                        <h6 className="text-lightGray text-xs py-4">
                                            Items Details
                                        </h6>
                                    </div>
                                    <div className="flex flex-col gap-2 mb-4">
                                        {selectedParcel?.customs?.map((item, index) => (
                                            <div
                                                className="flex  gap-4 items-center"
                                                key={index}
                                            >
                                                <div className="bg-white p-2 rounded-lg flex-shrink-0">
                                                    <img
                                                        src={PackageIcon}
                                                        alt="Package"
                                                        className="w-4 h-4"
                                                    />
                                                </div>
                                                <h4 className="font-semibold text-sm break-words whitespace-normal max-w-[220px]">
                                                    {item.itemName}
                                                </h4>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {!isDispatched && !isDelivered && !isConsolidate && (
                                <div
                                    className="bg-bg rounded-lg flex gap-4 p-4 text-sm font-semibold justify-between cursor-pointer"
                                    onClick={() => {
                                        handleEditParcel(selectedParcel);
                                        setDisableEditItem(true);
                                    }}
                                >
                                    <h3>View Item Details</h3>
                                    <RightOutlined />
                                </div>
                            )}
                            {atWareHouse && (
                                <>
                                    <div className="grid grid-cols-2 gap-2 rounded-lg border-t-[1px] border-stroke pt-4 mt-4">
                                        {parcelImages.map((image, index) => (
                                            <div
                                                className="col-span-1"
                                                key={index}
                                            >
                                                {/* <img
                                                    src={image?.imageUrl}
                                                    alt="product image"
                                                    className="!w-[132px] !h-[96px] object-contain bg-gray-200 rounded-[8px]"
                                                /> */}
                                                <ParcelImage src={image?.imageUrl} />
                                            </div>
                                        ))}
                                    </div>
                                    {selectedParcel?.images?.length > 0 && (
                                        <div className="bg-bg rounded-lg flex flex-col gap-2 p-4 mt-4">
                                            <div className="flex gap-4 text-sm font-semibold justify-between cursor-pointer">
                                                <h3>
                                                    Not satisfied with the uploaded parcel images?
                                                </h3>
                                                <RightOutlined />
                                            </div>
                                            <p className="text-lightGray text-xs">
                                                Reach out to our support team for assistance.
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </>
                    }
                </div>
                {isConsolidate && (
                    <div className="border-b-[1px] border-stroke py-4 space-y-4">
                        {!isConsolidate && (
                            <>
                                <div className="grid grid-cols-2 gap-2 rounded-lg">
                                    {Array.from({
                                        length: 5,
                                    }).map((_, index) => (
                                        <div className="col-span-1 !w-[300px] !h-[300px] !bg-black-500 !shadow-sm">
                                            {/* <img
                                                src={ProductImage}
                                                alt="product image"
                                                className="object-contain !bg-black-500 !shadow-sm"
                                            /> */}
                                        </div>
                                    ))}
                                </div>
                                <div className="bg-bg rounded-lg flex flex-col gap-2 p-4">
                                    <div className="flex gap-4 text-sm font-semibold justify-between cursor-pointer">
                                        <h3>Not satisfied with the uploaded parcel images?</h3>
                                        <RightOutlined />
                                    </div>
                                    <p className="text-lightGray text-xs">
                                        Reach out to our support team for assistance.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                )}
                {!isIncoming && !atWareHouse && selectedParcel?.id && (
                    <div className="pt-4 border-t-[1px] border-stroke">
                        <h4 className="text-sm font-semibold">Tracking</h4>
                        <div className="my-4 px-4">
                            {(isConsolidate ? isCombineLogsLoading : isParcelLogsLoading) ? (
                                <div className="text-center py-4">
                                    <p className="text-lightGray">
                                        Loading tracking information...
                                    </p>
                                </div>
                            ) : (isConsolidate ? combineParcelLogError : parcelLogsError) ? (
                                <div className="text-center py-4">
                                    <p className="text-red-500">
                                        Error loading tracking information
                                    </p>
                                </div>
                            ) : logs?.data?.length > 0 ? (
                                <Timeline
                                    mode="left"
                                    className="dark-timeline"
                                    items={logs.data.map((log, index) => {
                                        const isLast = index === logs.data.length - 1;
                                        console.log("log ", log);
                                        const displayedText = log?.event || 'Event';
                                        return {
                                            dot: (
                                                <div
                                                    onClick={() => handleOpenLog(log)}
                                                    className={`border-[1px] border-stroke rounded-sm  p-1 ${isLast ? 'bg-lime' : 'bg-bg'
                                                        }`}
                                                >
                                                    {displayedText?.toLowerCase() === "delivered" ? (
                                                        // <Tick />
                                                        <Tick className="h-6 mr-1 ml-1" />
                                                    ) : (
                                                        <img
                                                            // src={Truck}
                                                            // alt="truck"
                                                            src={getIconForEvent(displayedText)}
                                                            alt={displayedText}
                                                            className="h-6"
                                                        />
                                                    )}
                                                </div>
                                            ),
                                            children: (
                                                <div
                                                    onClick={() => handleOpenLog(log)}
                                                    className={`flex flex-col gap-1 pl-2 ${isLast ? 'text-black' : 'text-lightGray'
                                                        }`}
                                                >
                                                    <h5 className="text-sm font-medium">
                                                        <Tooltip title={log?.event}>
                                                            <span className=" cursor-pointer">
                                                                {displayedText}
                                                            </span>
                                                        </Tooltip>
                                                    </h5>
                                                    {/* <p className="text-xs">
                                                        {formatDate(log.createdAt)}
                                                    </p> */}
                                                    {/* {isLogOpen &&
                                                        log?.description &&
                                                        log.id === selectedLog?.id && ( */}
                                                    {log?.description && (
                                                        // <div className="relative text-xs p-2 bg-lime text-gray-800 rounded border border-black">
                                                        <div className=" italic  text-sm mb-1">
                                                            <button
                                                                className="absolute cursor-pointer top-1 right-2 text-white hover:text-white text-sm"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setSelectedLog(null);
                                                                    setIsLogOpen(false);
                                                                }}
                                                            >
                                                                &times;
                                                            </button>
                                                            {log?.description}
                                                        </div>
                                                    )}
                                                    <p className="text-xs">
                                                        {formatDate(log.createdAt)}
                                                    </p>
                                                </div>
                                            ),
                                        };
                                    })}
                                />
                            ) : (
                                <div className="text-center py-4">
                                    <p className="text-lightGray">
                                        No tracking information available
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
            {!isDispatched && !isDelivered && !atWareHouse && !isConsolidate && (
                <div className="border-t-[1px] border-stroke pt-6 max-sm:pt-4 flex justify-end">
                    <div className="px-6 max-sm:px-4 flex gap-2">
                        <button
                            className="border px-3 py-2 text-sm rounded-lg"
                            onClick={handleOpenDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                        <button
                            className="border-[1px] border-stroke px-3 py-2 text-sm rounded-lg cursor-pointer"
                            onClick={onClickEdit}
                        >
                            Edit
                        </button>
                    </div>
                </div>
            )}
            <DeleteParcelModal
                isModalOpen={deletePopup}
                handleCancel={handleCancelDelete}
                handleOk={handleDelete}
                loading={isDeleting}
            />
        </>
    );
};

export default ViewPackageDetail;
