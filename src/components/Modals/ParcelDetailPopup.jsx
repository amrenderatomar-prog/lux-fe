import { Input, Modal, Select, InputNumber, Form } from 'antd';
import {
    EditOutlined,
    CloseOutlined,
    PlusOutlined,
    CheckOutlined,
    DeleteOutlined,
    FileTextOutlined,
    UploadOutlined,
    Loading3QuartersOutlined,
} from '@ant-design/icons';
import DynmicBoderCard from '../ui/DynmicBoderCard';
import StatusCard from '../ui/StatusCard';
import {
    useDeconsolidateParcelMutation,
    useEditCombineParcelDetailMutation,
    useGetConsolidatedParcelDetailsQuery,
    useUploadParcelFileMutation,
    useGetCombinedParcelLogsQuery,
    useCreateCombinedParcelLogMutation,
    useEditCombinedParcelLogMutation,
    useDeleteCombinedParcelLogMutation,
    useDeleteImageMutation,
} from '../../pages/parcelManagement/feature/parcelApi';
import { useEffect, useState } from 'react';
import { errorNotification, successNotification } from './notifications';
import CreateCombinedLogModal from './CreateCombinedLogModal';
import { ExportParcelInvoiceButton } from '../../pages/parcelManagement/ExportInvoice';
import { Button } from '../common';
import updateKeyName from '../../lib/updateKeyName';
const ParcelDetailPopup = ({
    isModalOpen,
    handleOk,
    handleCancel,
    selectedPid,
    showAddConsolidatedParcelModal,
    setConsolidatePopupData,
}) => {
    const { data, error, isLoading, refetch } = useGetConsolidatedParcelDetailsQuery(
        { parcelId: selectedPid },
        {
            skip: !selectedPid,
        },
    );

    console.log(data, "Consolidated PArcel Data");
    const isPremium =
        data?.data?.user?.userMemberships[0]?.membership?.membershipType === 'free' ? false : true;
    const tagGridCount =
        (data?.data?.removeTags ? 1 : 0) +
        (data?.data?.removeBoxes ? 1 : 0) +
        (data?.data?.markAsGift ? 1 : 0);

    const tagsGridColsClass = `grid-cols-${tagGridCount || 1}`;
    const [editParcel, { isLoading: isParcelInLoading }] = useEditCombineParcelDetailMutation();
    const [deconsolidateParcel, { 
        isSuccess: deconsolidateSuccess, 
        isError: deconsolidateError,
        error: deconsolidateErrorData 
    }] = useDeconsolidateParcelMutation();
    
    useEffect(() => {
        if (deconsolidateError) {
            const errorMessage = deconsolidateErrorData?.data?.message || 
                'There was some error while deconsolidating the parcel, please try again later...';
            errorNotification(errorMessage);
            handleCancel();
        }
        if (deconsolidateSuccess) {
            successNotification('Deconsolidated parcels successfully');
            handleCancel();
        }
    }, [deconsolidateError, deconsolidateSuccess, deconsolidateErrorData]);
    const [uploadFile] = useUploadParcelFileMutation();

    const [isEdit, setIsEdit] = useState(false);
    const [isPhotoUploading, setIsPhotoUploading] = useState(false);
    const [isDocumentUploading, setIsDocumentUploading] = useState(false);
    const [imageItems, setImageItems] = useState([]);
    const [docItems, setDocItems] = useState([]);
    const [newImages, setNewImages] = useState([]);
    const [editData, setEditData] = useState({
        carrier: data?.data?.carrier || null,
        status: data?.data?.status || null,
        storageLocation: data?.data?.storageLocation || null,
        trackingNumber: data?.data?.trackingNumber || null,
        images: [],
        consolidationStatus: data?.data?.consolidationStatus || null,
        shipmentStatus: data?.data?.shipmentStatus || null,
        length: data?.data?.length || null,
        height: data?.data?.height || null,
        width: data?.data?.width || null,
        actualWeight: data?.data?.actualWeight || null,
        chargeableWeight: data?.data?.chargeableWeight || null

    });
    const inputClass = '!bg-bg !text-primaryDark !border-none !font-medium !w-full';

    useEffect(() => {
        if (data) {
            console.log(data);
            // For combined parcels, default status to "At Warehouse" if null
            const defaultStatus = data?.data?.status || 'At Warehouse';
            
            setEditData({
                carrier: data?.data?.carrier || null,
                status: defaultStatus,
                storageLocation: data?.data?.storageLocation || null,
                trackingNumber: data?.data?.trackingNumber || null,
                consolidationStatus: data?.data?.consolidationStatus,
                shipmentStatus: data?.data?.shipmentStatus || null,
                length: data?.data?.length || null,
                height: data?.data?.height || null,
                width: data?.data?.width || null,
                actualWeight: data?.data?.actualWeight || null,
                chargeableWeight: data?.data?.chargeableWeight || null

            });
            setImageItems([
                ...(data?.data?.images?.filter((image) => image.label === 'Image') || []),
                ...(data?.data?.parcels || []).flatMap(
                    (parcel) => parcel.images?.filter((img) => img.label === 'Image') || [],
                ),
            ]);
            setDocItems([
                ...(data?.data?.images?.filter((image) => image.label === 'Document') || []),
                ...(data?.data?.parcels || []).flatMap(
                    (parcel) => parcel.images?.filter((img) => img.label === 'Document') || [],
                ),
            ]);
            setConsolidatePopupData({
                userId: data?.data?.user?.id,
                userName: data?.data?.user?.fullName,
                email: data?.data?.user?.email,
                warehouseId: data?.data?.warehouse?.id,
                parcelIds: data?.data?.parcels?.map((item) => item.id),
            });
        }
    }, [data?.data]);

    // Synchronize shipmentStatus with status when status is 'Delivered'
    useEffect(() => {
        if (editData.status === 'Delivered' && editData.shipmentStatus !== 'delivered') {
            setEditData((prev) => ({
                ...prev,
                shipmentStatus: 'delivered', // Changed from 'Delivered' to 'delivered'
            }));
        }
    }, [editData.status]);

    // Reset shipmentStatus when status is no longer 'Delivered'
    useEffect(() => {
        if (
            editData.status !== 'Delivered' &&
            data?.data?.shipmentStatus &&
            editData.shipmentStatus === 'delivered'
        ) {
            setEditData((prev) => ({
                ...prev,
                shipmentStatus: data?.data?.shipmentStatus || null,
            }));
        }
    }, [editData.status, data]);

    const CustomStatusComponent = ({ url, name }) => (
        <div className=" flex items-center gap-x-4">
            <div className=" w-11 h-11">
                {url && (
                    <img
                        src={url}
                        className=" w-full h-full rounded-xl object-cover"
                    />
                )}
            </div>
            <div className="text-base font-semibold">{name}</div>
        </div>
    );

    const accumulateTotalConsolidatedWeight = (items) => {
        if (!items?.length) return [];
        return items?.reduce((acc, item) => {
            const value = parseFloat(item.weight || '0');
            return acc + value;
        }, 0);
    };

    const handleSubmit = async () => {
        // FRONTEND VALIDATION: Check if trying to dispatch without consolidation
        if (editData.status === 'Dispatched' && editData.consolidationStatus !== 'consolidate') {
            errorNotification('Combined parcel must be consolidated before it can be dispatched');
            return;
        }

        // Note: Weight validation removed - individual parcels already have weights
        // Total Consolidated Weight is automatically calculated from parcel weights
        // actualWeight and chargeableWeight are optional override values

        const payloadWithFiles = {
            ...editData,
            images: [
                ...imageItems.filter((image) => (image.id ? false : true)),
                ...docItems.filter((image) => (image.id ? false : true)),
            ],
        };

        try {
            const response = await editParcel({
                parcelId: selectedPid,
                data: payloadWithFiles,
            }).unwrap();
            handleCancel();
            successNotification(response?.message || 'Parcel updated successfully');
            setEditData({
                carrier: null,
                status: null,
                storageLocation: null,
                length: 0,
                width: 0,
                height: 0,
                weight: 0,
                images: [],
            });
            setIsEdit(false);
        } catch (error) {
            const errorMessage = error?.data?.message || error?.message || 'Failed to edit parcel';
            errorNotification(errorMessage);
            console.error('Failed to edit parcel: ', error);
        }
    };

    const handleDeconsolidateParcel = async (removeParcelId) => {
        const data = {
            removeParcelIds: [removeParcelId],
        };
        try {
            const response = await editParcel({
                parcelId: selectedPid,
                data: data,
            }).unwrap();
            successNotification(response?.message || 'Parcel removed from consolidation successfully');
            // ✅ Re-fetch the updated data
            refetch();
        } catch (error) {
            const errorMessage = error?.data?.message || 'Failed to deconsolidate parcel';
            errorNotification(errorMessage);
            console.error('Failed to deconsolidate parcel : ', error);
        }
    };

    // upload file functions
    const handleUploadFiles = async (e, isDoc) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            if (isDoc) {
                setIsDocumentUploading(true);
            } else {
                setIsPhotoUploading(true);
            }
            const response = await uploadFile(formData).unwrap();

            if (response?.data) {
                if (isDoc) {
                    setDocItems((prev) => [
                        ...prev,
                        {
                            imageUrl: response?.data,
                            name: file.name,
                            label: 'Document',
                        },
                    ]);
                } else {
                    setImageItems((prev) => [
                        ...prev,
                        {
                            imageUrl: response?.data,
                            name: file.name,
                            label: 'Image',
                        },
                    ]);
                }
                successNotification('File uploaded successfully');
            }
        } catch (error) {
            console.error('Upload failed', error);
            message.error('Failed to upload file. Please try again.');
        } finally {
            if (isDoc) {
                setIsDocumentUploading(false);
            } else {
                setIsPhotoUploading(false);
            }
        }
    };
    const [deleteImage] = useDeleteImageMutation();
    const handleDeleteFiles = (index, isDoc, imageId) => {
        if (!isEdit || !imageId) return;

        //deleting the image from the database
        deleteImage({
            parcelId: selectedPid,
            imageId: imageId,
            isCombined: true,
        });

        if (isDoc) {
            setDocItems((prev) => prev.filter((_, i) => i !== index));
        } else {
            setImageItems((prev) => prev.filter((_, i) => i !== index));
        }
    };

    const shipmentStatusOptions = [
        { value: 'In Transit', label: 'In Transit' },
        { value: 'Out For Delivery', label: 'Forwarded for Delivery' },
    ];

    const statusOptions = [
        { value: 'Incoming', label: 'Incoming' },
        { value: 'At Warehouse', label: 'At Warehouse' },
        { value: 'Dispatched', label: 'Dispatched' },
        { value: 'Cancelled', label: 'Cancelled' },
        { value: 'Delivered', label: 'Delivered' },
    ];

    // For combined parcels, exclude "Incoming" as they start at "At Warehouse"
    const availableStatusOptions = (() => {
        const currentStatus = data?.data?.status;
        let options = statusOptions;
        
        // ALWAYS remove "Incoming" for combined parcels (type is always 'combined' here)
        options = options.filter((opt) => opt.value !== 'Incoming');
        
        // Apply flow restrictions - disable options that skip steps
        options = options.map(opt => {
            let disabled = false;
            
            // If current status is "At Warehouse"
            if (currentStatus === 'At Warehouse') {
                // Can only go to "Dispatched" or "Cancelled", disable "Delivered"
                if (opt.value === 'Delivered') {
                    disabled = true;
                }
            }
            
            // If current status is "Dispatched"
            if (currentStatus === 'Dispatched') {
                // Can only go to "Delivered", disable "Cancelled" and "At Warehouse"
                if (opt.value === 'Cancelled' || opt.value === 'At Warehouse') {
                    disabled = true;
                }
            }
            
            // If current status is "Delivered" or "Cancelled", disable all changes (final states)
            if (currentStatus === 'Delivered' || currentStatus === 'Cancelled') {
                if (opt.value !== currentStatus) {
                    disabled = true;
                }
            }
            
            return { ...opt, disabled };
        });
        
        return options;
    })();

    const [isLogModalOpen, setIsLogModalOpen] = useState(false);
    const [editLogData, setEditLogData] = useState(null);
    const [logForm] = Form.useForm(); // If using antd v4+, use Form.useForm()

    const {
        data: combinedLogsData,
        isLoading: isLogsLoading,
        refetch: refetchCombinedLogs,
    } = useGetCombinedParcelLogsQuery(
        { combinedParcelId: data?.data?.id },
        { skip: !data?.data?.id },
    );
    const EventTypes = [
        'At Warehouse',
        'Consolidate',
        'Dispatched from Warehouse',
        'In-Transit',
        'At Customs',
        'Received at Local Facility',
        'Out for Delivery',
        'Forwarded for Delivery',
        'Delivered',
    ];
    const getFiltredEventTypes = () => {
        const logArr = combinedLogsData?.data;
        if (!logArr) {
            return EventTypes;
        }
        if (logArr.length < 1) {
            return EventTypes;
        }
        const lastLog = logArr[logArr.length - 1];
        const sliceUpto = EventTypes.indexOf(lastLog.event);
        if (sliceUpto == -1) {
            console.log('log event not found in event arr', lastLog);
            return EventTypes;
        }
        return EventTypes.slice(sliceUpto + 1);
    };

    const [createCombinedLog] = useCreateCombinedParcelLogMutation();
    const [editCombinedLog] = useEditCombinedParcelLogMutation();
    const [deleteCombinedLog] = useDeleteCombinedParcelLogMutation();

    const handleLogSubmit = (values) => {
        const payload = {
            event: values.event,
            description: values.description,
            metadata: { info: values.extraInfo },
            ...(editLogData ? {} : { combinedParcelId: data?.data?.id }),
        };

        const mutation = editLogData
            ? editCombinedLog({ id: editLogData.id, data: payload })
            : createCombinedLog(payload);

        mutation
            .unwrap()
            .then(() => {
                successNotification(
                    editLogData ? 'Log updated successfully' : 'Log created successfully',
                );
                setIsLogModalOpen(false);
                setEditLogData(null);
                logForm.resetFields();
                refetchCombinedLogs();
            })
            .catch((err) => {
                errorNotification('Failed to save log');
                console.error('Log save failed:', err);
            });
    };
    // useEffect(() => {
    //     if (editData.status === 'Delivered' && editData.shipmentStatus !== 'Delivered') {
    //         setEditData((prev) => ({
    //             ...prev,
    //             shipmentStatus: 'Delivered',
    //         }));
    //     }
    // }, [editData.status]);
    return (
        <Modal
            open={isModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
            centered
            className="antModal"
            closeIcon={null}
            title={
                <div className="flex flex-row justify-between">
                    <h3 className="text-sm font-semibold mb-0">Parcel Detail</h3>
                    <div className="flex gap-4">
                        {!isEdit && (
                            <button
                                onClick={() => setIsEdit(true)}
                                className="w-fit border-[1px] border-stroke rounded-lg p-3 text-lightGray text-xs font-normal cursor-pointer"
                            >
                                Edit <EditOutlined className="pl-1" />
                            </button>
                        )}
                        <button
                            onClick={handleCancel}
                            className="w-fit border-[1px] border-stroke rounded-lg p-3 text-lightGray text-xs font-normal cursor-pointer"
                        >
                            <CloseOutlined className="text-primaryDark" />
                        </button>
                    </div>
                </div>
            }
        >
            <div className="border border-stroke rounded-2xl mb-6 flex flex-col">
                {/* <-------------------------upper ---------------------> */}
                <div className="flex w-full justify-between border-b border-stroke">
                    <DynmicBoderCard
                        copy={true}
                        title="User Name"
                        value={data?.data?.user?.fullName}
                    />
                    <DynmicBoderCard
                        copy={true}
                        title="Parcel Type"
                        value="Combined Parcel"
                    />
                    {!isEdit ? (
                        <DynmicBoderCard
                            copy={true}
                            title="Tracking Number"
                            value={data?.data?.trackingNumber}
                        />
                    ) : (
                        <div className="flex flex-col w-full justify-center p-6">
                            <div className="text-lightGray text-xs mb-2">Tracking Number</div>
                            <Input
                                value={editData?.trackingNumber || ''}
                                onChange={(e) =>
                                    setEditData({
                                        ...editData,
                                        trackingNumber: e.target.value,
                                    })
                                }
                                rootClassName="rounded-md h-[3.125rem]"
                                placeholder="Tracking Number"
                                className={inputClass}
                            />
                        </div>
                    )}
                </div>
                {/* <-------------------lower ------------------------> */}
                <div className="flex w-full justify-between">
                    {!isEdit ? (
                        <>
                            <DynmicBoderCard
                                copy={false}
                                title="Carrier"
                                value={data?.data?.carrier}
                            />
                            <DynmicBoderCard
                                copy={false}
                                title="Status"
                                customComponent={<StatusCard value={data?.data?.status || 'At Warehouse'} />}
                            />
                            {(data?.data?.status === 'Dispatched' || data?.data?.status === 'Delivered') && (
                                <DynmicBoderCard
                                    copy={false}
                                    title="Shipment status"
                                    customComponent={<StatusCard value={updateKeyName(data?.data?.shipmentStatus)} />}
                                />
                            )}
                            <DynmicBoderCard
                                copy={false}
                                title="Storage Location"
                                value={data?.data?.storageLocation}
                            />
                        </>
                    ) : (
                        <>
                            <div className="flex flex-col w-full justify-center p-6">
                                <div className="text-lightGray text-xs mb-2">Carrier</div>
                                <Input
                                    rootClassName="rounded-md h-[3.125rem]"
                                    value={editData?.carrier || ''}
                                    onChange={(e) =>
                                        setEditData({
                                            ...editData,
                                            carrier: e.target.value,
                                        })
                                    }
                                    placeholder="Carrier"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col w-full justify-center p-6">
                                <div className="text-lightGray text-xs mb-2">Status</div>
                                <Select
                                    value={editData?.status || data?.data?.status || 'At Warehouse'}
                                    onChange={(value) =>
                                        setEditData({
                                            ...editData,
                                            status: value,
                                        })
                                    }
                                    placeholder="Select Status"
                                    className="custom-select"
                                    popupClassName="custom-select-dropdown"
                                    options={availableStatusOptions}
                                />
                            </div>
                            {(editData?.status === 'Dispatched' || editData?.status === 'Delivered' || 
                              data?.data?.status === 'Dispatched' || data?.data?.status === 'Delivered') && (
                                <div className="flex flex-col w-full justify-center p-6">
                                    <div className="text-lightGray text-xs mb-2">Shipment Status</div>
                                    <Select
                                        value={
                                            editData?.status === 'Delivered'
                                                ? 'Delivered'
                                                : editData?.shipmentStatus || data?.data?.shipmentStatus || undefined
                                        }
                                        onChange={(value) =>
                                            setEditData({
                                                ...editData,
                                                shipmentStatus: value,
                                            })
                                        }
                                        placeholder="Select Shipment Status"
                                        className="custom-select"
                                        popupClassName="custom-select-dropdown"
                                        options={shipmentStatusOptions}
                                        disabled={
                                            editData?.consolidationStatus === 'pending consolidation' ||
                                            data?.data?.shipmentStatus === 'pending' ||
                                            editData?.status === 'Delivered'
                                        }
                                    />
                                </div>
                            )}
                            <div className="flex flex-col w-full justify-center p-6">
                                <div className="text-lightGray text-xs mb-2">Storage Location</div>
                                <Input
                                    value={editData?.storageLocation || ''}
                                    onChange={(e) =>
                                        setEditData({
                                            ...editData,
                                            storageLocation: e.target.value,
                                        })
                                    }
                                    rootClassName="rounded-md h-[3.125rem]"
                                    placeholder="Storage Location"
                                    className={inputClass}
                                />
                            </div>
                        </>
                    )}
                    {/* <DynmicBoderCard copy={false} title="Estimated Delivery Date" value="09 Oct, 2025" /> */}
                </div>
            </div>

            {/* <---------------------- Consolidated Package Details Section ----------------->*/}
            <div className="text-sm font-semibold mb-4">Consolidated Package Details</div>
            <div className="border border-stroke rounded-2xl mb-11 flex flex-col">
                {/* <-------------------------upper ---------------------> */}
                <div className="flex w-full justify-between border-b border-stroke">
                    <DynmicBoderCard
                        copy={false}
                        title="Consolidation ID"
                        value={`${data?.data?.combinedParcelId}`}
                    />
                    {!isEdit ? (
                        <DynmicBoderCard
                            copy={false}
                            title="Consolidation Status"
                            value={data?.data?.consolidationStatus}
                        />
                    ) : (
                        <div className="flex flex-col w-full justify-center p-6">
                            <div className="text-lightGray text-xs mb-2">Consolidation Status</div>
                            <Select
                                disabled={data?.data?.consolidationStatus === 'consolidate'}
                                value={editData?.consolidationStatus || data?.data?.consolidationStatus || undefined}
                                onChange={(value) =>
                                    setEditData({
                                        ...editData,
                                        consolidationStatus: value,
                                    })
                                }
                                placeholder="Consolidation Status"
                                className="custom-select"
                                popupClassName="custom-select-dropdown"
                                options={[
                                    {
                                        value: 'pending consolidation',
                                        label: 'pending consolidation',
                                    },
                                    {
                                        value: 'consolidate',
                                        label: 'consolidated',
                                    },
                                ]}
                            />
                        </div>
                    )}
                    <DynmicBoderCard
                        copy={false}
                        title="Number of Packages Merged"
                        value={data?.data?.parcels?.length}
                    />
                </div>
            </div>

            <div className="text-sm font-semibold mb-4">Package Dimension and Weight</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <div className="flex flex-col">
                    <label className="text-lightGray text-xs mb-2">Length</label>
                    <InputNumber
                        min={0}
                        defaultValue={data?.data?.length}
                        value={editData?.length}
                        onChange={(value) => setEditData({ ...editData, length: value })}
                        disabled={!isEdit}
                        className={`rounded-md w-full h-[3.125rem] ${inputClass}`}
                        controls={true} // prevent scroll-based number changes
                    />
                </div>

                <div className="flex flex-col">
                    <label className="text-lightGray text-xs mb-2">Width</label>
                    <InputNumber
                        min={0}
                        value={editData?.width}
                        onChange={(value) => setEditData({ ...editData, width: value })}
                        disabled={!isEdit}
                        className={`rounded-md w-full h-[3.125rem] ${inputClass}`}
                        controls={true}
                    />
                </div>

                <div className="flex flex-col">
                    <label className="text-lightGray text-xs mb-2">Height</label>
                    <InputNumber
                        min={0}
                        value={editData?.height}
                        onChange={(value) => setEditData({ ...editData, height: value })}
                        disabled={!isEdit}
                        className={`rounded-md w-full h-[3.125rem] ${inputClass}`}
                        controls={true}
                    />
                </div>
            </div>

            {/* weight section */}
            <div className=" grid grid-cols-3 gap-4 mb-4">
                <div className="flex flex-col">
                    <label className="text-lightGray text-xs mb-2">Actual Weight</label>
                    <InputNumber
                        min={0}
                        value={editData?.actualWeight}
                        onChange={(value) => setEditData({ ...editData, actualWeight: value })}
                        disabled={!isEdit}
                        className={`rounded-md w-full h-[3.125rem] ${inputClass}`}
                        controls={true}
                        max={30}
                    />
                </div>
                <div className="flex flex-col">
                    <label className="text-lightGray text-xs mb-2">Total Chargeable weight</label>
                    <InputNumber
                        min={0}
                        value={editData?.chargeableWeight}
                        onChange={(value) => setEditData({ ...editData, chargeableWeight: value })}
                        disabled={!isEdit}
                        className={`rounded-md w-full h-[3.125rem] ${inputClass}`}
                        controls={true}
                        max={30}
                    />
                </div>
                <div className="flex flex-col">
                    <label className="text-lightGray text-xs mb-2">Total Consolidated Weight</label>
                    <InputNumber
                        min={0}
                        value={accumulateTotalConsolidatedWeight(data?.data?.parcels)}
                        disabled
                        className={`rounded-md w-full h-[3.125rem] ${inputClass}`}
                        controls={true}
                        max={30}
                    />
                </div>
            </div>

            {/* <---------------------- Package Details Section ----------------->*/}
            <div className="text-sm font-semibold mb-4">Packages</div>
            <div className="border border-stroke rounded-2xl mb-4 flex flex-col">
                {/* <-------------------------upper ---------------------> */}
                {data?.data?.parcels?.map((item, i) => {
                    return (
                        <div
                            className={`flex w-full justify-between  ${i === 0 && 'border-stroke border-b'
                                }`}
                        >
                            <DynmicBoderCard
                                copy={false}
                                customComponent={
                                    <CustomStatusComponent
                                        url=""
                                        name={`Package-${i + 1}`}
                                    />
                                }
                            />
                            <DynmicBoderCard
                                copy={true}
                                title="Parcel ID"
                                value={`${item?.parcelId}`}
                            />
                            <DynmicBoderCard
                                copy={true}
                                title="Original Tracking Number"
                                value={item?.trackingNumber}
                            />
                            <DynmicBoderCard
                                copy={false}
                                title="Weight"
                                value={item?.weight ? `${item?.weight}kgs` : '-'}
                            />
                            {data?.data?.parcels?.length > 2 && (
                                <div
                                    onClick={() => handleDeconsolidateParcel(item?.id)}
                                    className="flex flex-col items-center justify-center p-6 border-r-[1px] cursor-pointer border-stroke border-b-[1px]"
                                >
                                    <DeleteOutlined className="text-lg" />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
            <button
                onClick={showAddConsolidatedParcelModal}
                className="w-fit border-[1px] border-stroke rounded-lg p-3 text-lightGray text-xs font-normal cursor-pointer mb-6"
            >
                Add Package <PlusOutlined className="pl-1" />
            </button>

            {/* Additional requests */}
            {(data?.data?.removeTags || data?.data?.removeBoxes || data?.data?.markAsGift) && (
                <>
                    <div className="text-sm font-semibold mb-4">Additional requests</div>
                    {/* the grid count dynamic class is just a work around to meet dead lines try using flex properly  */}
                    <div
                        className={`border border-stroke rounded-2xl mb-6 grid ${tagsGridColsClass}`}
                    >
                        {data?.data?.removeTags && (
                            <div className="col-span-1 p-6 flex justify-between items-center text-sm font-medium">
                                <h4>Remove Tags</h4>
                                <CheckOutlined />
                            </div>
                        )}
                        {data?.data?.removeBoxes && (
                            <div className="col-span-1 p-6 flex justify-between items-center text-sm font-medium border-x-[1px] border-stroke">
                                <h4>Remove Boxes</h4>
                                <CheckOutlined />
                            </div>
                        )}
                        {data?.data?.markAsGift && (
                            <div className="col-span-1 p-6 flex justify-between items-center text-sm font-medium">
                                <h4>Mark as a gift ?</h4>
                                <CheckOutlined />
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* bottom section */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                {/* photos */}
                <div className="p-6 col-span-1 border-[1px] border-stroke rounded-lg">
                    <div className="flex justify-between mb-4">
                        <div className="text-sm font-semibold">Photos</div>
                        {imageItems?.length > 0 ? (
                            <>
                                <label
                                    htmlFor={
                                        isEdit && !isPhotoUploading ? 'image-upload' : undefined
                                    }
                                    className={`w-fit rounded-lg p-3 text-white bg-primaryDark text-xs font-normal ${isEdit ? 'cursor-pointer' : 'cursor-no-drop opacity-50'
                                        } ${imageItems.length >= 2 && !isPremium ? 'opacity-65' : ''} `}
                                >
                                    {isPhotoUploading ? (
                                        <span className="flex items-center gap-2">
                                            Uploading...
                                            <Loading3QuartersOutlined className="animate-spin" />{' '}
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            {imageItems.length >= 2
                                                ? isPremium
                                                    ? 'Additional Photo Requested'
                                                    : 'Free upload limit reached'
                                                : 'Additional Photo Requested'}
                                            <PlusOutlined className="pl-1" />
                                        </span>
                                    )}
                                </label>
                                <input
                                    onChange={(e) => handleUploadFiles(e, false)}
                                    type="file"
                                    disabled={imageItems.length >= 2 && !isPremium}
                                    accept="image/*"
                                    className="hidden"
                                    id="image-upload"
                                />
                            </>
                        ) : (
                            ''
                        )}
                    </div>
                    {imageItems?.length > 0 ? (
                        <div className="grid grid-cols-2 gap-4">
                            {imageItems?.map((item, i) => (
                                <div
                                    className="aspect-square rounded-lg relative"
                                    key={i}
                                >
                                    <div
                                        onClick={() => handleDeleteFiles(i, false, item?.id)}
                                        className={`absolute right-2 top-2 border-[1px] border-stroke rounded-lg bg-white py-2 px-3 ${isEdit ? 'cursor-pointer' : 'cursor-no-drop opacity-80'
                                            }`}
                                    >
                                        <DeleteOutlined />
                                    </div>
                                    <img
                                        src={item?.imageUrl}
                                        alt="image"
                                        className="w-full h-full object-contain rounded-lg"
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <label
                                htmlFor={isEdit && !isPhotoUploading ? 'image-upload' : undefined}
                                className={`w-fit border-[1px] border-stroke rounded-lg p-3 text-lightGray text-xs font-normal mb-6 ${isEdit ? 'cursor-pointer' : 'cursor-no-drop'
                                    }`}
                            >
                                {isPhotoUploading ? (
                                    <span className="flex items-center gap-2">
                                        Uploading...
                                        <Loading3QuartersOutlined className="animate-spin" />{' '}
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2">
                                        Upload Parcel Photo <UploadOutlined className="pl-1" />
                                    </span>
                                )}
                            </label>
                            <input
                                onChange={(e) => handleUploadFiles(e, false)}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                id="image-upload"
                            />
                        </div>
                    )}
                </div>
                <div className="col-span-1 flex flex-col gap-4">
                    {/* documents */}
                    <div className="p-6 col-span-1 border-[1px] border-stroke rounded-lg">
                        <div className="flex justify-between items-center">
                            <div className="text-sm font-semibold mb-4">Documents</div>
                            {docItems?.length > 0 ? (
                                <>
                                    <label
                                        htmlFor={
                                            isEdit && !isDocumentUploading
                                                ? 'file-upload'
                                                : undefined
                                        }
                                        className={`w-fit border-[1px] border-stroke rounded-lg p-3 text-white bg-primaryDark text-xs font-normal mb-6 ${isEdit ? 'cursor-pointer' : 'cursor-no-drop opacity-50'
                                            } ${docItems.length >= 2 && !isPremium ? 'opacity-65' : ''
                                            }`}
                                    >
                                        {isDocumentUploading ? (
                                            <span className="flex items-center gap-2">
                                                Uploading...
                                                <Loading3QuartersOutlined className="animate-spin" />{' '}
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-2">
                                                {docItems.length >= 2 && !isPremium
                                                    ? 'Free upload limit reached'
                                                    : 'Upload Document'}
                                                <UploadOutlined className="pl-1" />
                                            </span>
                                        )}
                                    </label>
                                    <input
                                        onChange={(e) => handleUploadFiles(e, true)}
                                        type="file"
                                        disabled={docItems.length >= 2 && !isPremium}
                                        accept="image/*,application/pdf"
                                        className="hidden"
                                        id="file-upload"
                                    />
                                </>
                            ) : (
                                ''
                            )}
                        </div>
                        <div>
                            {docItems?.length > 0 ? (
                                <div className="border-[1px] border-stroke rounded-lg">
                                    {docItems?.map((item, i) => (
                                        <div
                                            className="flex justify-between items-center gap-2 p-4 text-sm text-lightGray font-semibold border-b-[1px] border-stroke"
                                            key={i}
                                        >
                                            <div className="flex gap-2">
                                                <FileTextOutlined />
                                                <h6>{item?.name}</h6>
                                            </div>
                                            <div
                                                onClick={() => handleDeleteFiles(i, true, item?.id)}
                                                className={`${isEdit
                                                    ? 'cursor-pointer'
                                                    : 'cursor-no-drop opacity-80'
                                                    }`}
                                            >
                                                <DeleteOutlined className="text-lg" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center justify-center my-8">
                                    <label
                                        htmlFor={
                                            isEdit && !isDocumentUploading
                                                ? 'file-upload'
                                                : undefined
                                        }
                                        className={`w-fit border-[1px] border-stroke rounded-lg p-3 text-lightGray text-xs font-normal mb-6 ${isEdit ? 'cursor-pointer' : 'cursor-no-drop'
                                            }`}
                                    >
                                        {isDocumentUploading ? (
                                            <span className="flex items-center gap-2">
                                                Uploading...
                                                <Loading3QuartersOutlined className="animate-spin" />{' '}
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-2">
                                                Upload Document <UploadOutlined className="pl-1" />
                                            </span>
                                        )}{' '}
                                    </label>
                                    <input
                                        onChange={(e) => handleUploadFiles(e, true)}
                                        type="file"
                                        accept="image/*,application/pdf"
                                        className="hidden"
                                        id="file-upload"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                    {/* parcel history */}
                    <div className="p-6 col-span-1 border-[1px] border-stroke rounded-lg">
                        <div className="flex justify-between items-center mb-4">
                            <div className="text-sm font-semibold">
                                Parcel History & Activity Log
                            </div>
                            <button
                                onClick={() => {
                                    setIsLogModalOpen(true);
                                    setEditLogData(null);
                                }}
                                disabled={!isEdit}
                                className="w-fit border-[1px] border-stroke rounded-lg p-2 text-xs font-normal"
                            >
                                Create Log
                            </button>
                        </div>
                        <div className="flex gap-2 px-4 py-2 text-sm border-b-[1px] border-stroke">
                            <h6 className="w-1/3">Date & Time</h6>
                            <h6 className="w-1/4">Event</h6>
                            <h6 className="w-1/4">Description</h6>
                            <h6 className="w-1/4">Edit Log</h6>
                        </div>
                        {combinedLogsData?.data?.length > 0
                            ? combinedLogsData.data.map((log, index) => (
                                <div
                                    key={index}
                                    className="flex gap-2 p-4 text-sm text-lightGray font-semibold border-b-[1px] border-stroke"
                                >
                                    <h6 className="w-1/3">
                                        {/* format date here, e.g. */}
                                        {log.createdAt}
                                    </h6>
                                    <h6 className="w-1/4">{log.event}</h6>
                                    <h6 className="w-1/4">{log.description}</h6>
                                    <div className="w-1/4 flex gap-2">
                                        <button
                                            onClick={() => {
                                                setEditLogData(log);
                                                setIsLogModalOpen(true);
                                            }}
                                            className="border px-2 py-1 rounded"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => {
                                                deleteCombinedLog(log.id)
                                                    .unwrap()
                                                    .then(() => {
                                                        successNotification('Log deleted');
                                                        refetchCombinedLogs();
                                                    })
                                                    .catch(() =>
                                                        errorNotification('Delete failed'),
                                                    );
                                            }}
                                            className="border px-2 py-1 rounded text-red-500"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))
                            : !isLogsLoading && (
                                <div className="p-4 text-sm text-gray-400">No logs found.</div>
                            )}
                    </div>
                </div>
            </div>

            {/* action buttons */}

            <div className="flex justify-end gap-2 border-t-[1px] border-stroke px-6 pt-6">
                <ExportParcelInvoiceButton
                    isCombined={true}
                    selectedParcelId={selectedPid}
                    needInvoice={
                        editData?.status === 'Dispatched' || editData?.status === 'Delivered'
                    }
                />
                <Button
                    onClick={() => {
                        deconsolidateParcel({ id: data?.data?.id });
                    }}
                    className={`w-fit border-[1px] border-stroke rounded-lg p-3 text-sm font-normal ${data?.data?.shipmentStatus == "pending" ? "cursor-pointer" : "cursor-not-allowed"} mb-6`}
                    disabled={data?.data?.status === "Dispatched" || data?.data?.status === "Delivered"}
                >
                    Deconsolidate
                </Button>
                <Button
                    onClick={handleSubmit}
                    disabled={!isEdit || isParcelInLoading}
                    className={`w-fit border-[1px] hover:cursor-pointer border-stroke rounded-lg p-3 ${isEdit ? 'bg-primaryDark text-white' : 'text-lightGray bg-bg'
                        } text-sm font-normal cursor-pointer mb-6`}
                    isLoading={isParcelInLoading}
                >
                    Save Changes <CheckOutlined className="pl-1" />
                </Button>
            </div>

            <CreateCombinedLogModal
                open={isLogModalOpen}
                onCancel={() => {
                    setIsLogModalOpen(false);
                    setEditLogData(null);
                    logForm.resetFields();
                }}
                onSubmit={handleLogSubmit}
                initialValues={editLogData}
                eventOptions={getFiltredEventTypes().map((event) => ({
                    value: event,
                    label: event,
                }))}
                title={editLogData ? 'Edit Log' : 'Create Log'}
                okText={editLogData ? 'Update Log' : 'Create Log'}
                cancelText="Cancel"
                loading={false}
                form={logForm}
            />
        </Modal>
    );
};

export default ParcelDetailPopup;
