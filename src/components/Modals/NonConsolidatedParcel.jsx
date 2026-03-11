// import { useParams } from "react-router-dom";
import { Button, Form, Input, InputNumber, Modal, Select } from 'antd';
import { Button as SaveButton } from '../common';
import { useParams } from 'react-router-dom';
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
    useEditParcelDetailMutation,
    useGetNonConsolidatedParcelDetailsQuery,
    useUploadParcelFileMutation,
    useGetParcelLogsQuery,
    useCreateParcelLogMutation,
    useEditParcelLogMutation,
    useDeleteImageMutation,
} from '../../pages/parcelManagement/feature/parcelApi';
import { useEffect, useState } from 'react';
import { errorNotification, successNotification } from './notifications';
import moment from 'moment';
import TextArea from 'antd/es/input/TextArea';
import { isError, slice } from 'lodash';
import CreateLogModal from './CreateLogModal';
import { ExportParcelInvoiceButton } from '../../pages/parcelManagement/ExportInvoice';

const NonConsolidatedParcel = ({ isModalOpen, handleOk, handleCancel, selectedPid }) => {
    const { parcelId } = useParams();
    const { data, error, isLoading } = useGetNonConsolidatedParcelDetailsQuery(
        { parcelId: selectedPid },
        {
            skip: !selectedPid,
        },
    );

    const isUserFromIndia = data?.data?.user?.phoneCode?.trim() === '+91';
    console.log("currentParcel", data);


    const [createParcelLog] = useCreateParcelLogMutation();
    const [editParcelLog, { isLoading: isParcelInLoading }] = useEditParcelLogMutation();

    const [editParcel, { isLoading: isParcelEditing }] = useEditParcelDetailMutation();
    const [uploadFile] = useUploadParcelFileMutation();
    const [isEdit, setIsEdit] = useState(false);
    const [isPhotoUploading, setIsPhotoUploading] = useState(false);
    const [isLogModalOpen, setIsLogModalOpen] = useState(false);
    const [editLogData, setEditLogData] = useState(null);
    const [isDocumentUploading, setIsDocumentUploading] = useState(false);
    const [imageItems, setImageItems] = useState([]);
    const [newUploadedImages, setNewUploadedImages] = useState([]);
    const [newUploadedDOocs, setNewUploadedDocs] = useState([]);
    const [docItems, setDocItems] = useState([]);
    const [editData, setEditData] = useState({
        carrier: null,
        status: null,
        storeLocation: null,
        length: 0,
        width: 0,
        height: 0,
        weight: 0,
        images: [],
        shipmentStatus: null,
        trackingNumber: null,
    });


    const [form] = Form.useForm();
    const inputClass = '!bg-bg !text-primaryDark !border-none !font-medium !w-full';
    const tagGridCount =
        (data?.data?.removeTags ? 1 : 0) +
        (data?.data?.removeBoxes ? 1 : 0) +
        (data?.data?.markAsGift ? 1 : 0);

    const tagsGridColsClass = `grid-cols-${tagGridCount || 1}`;
    useEffect(() => {
        if (data?.data) {
            setEditData(prev => ({
                ...prev,
                carrier: data.data.carrier ?? prev.carrier,
                status: data.data.status ?? prev.status,
                storeLocation: data.data.storeLocation ?? prev.storeLocation,
                length: data.data.length ?? prev.length,
                width: data.data.width ?? prev.width,
                height: data.data.height ?? prev.height,
                weight: data.data.weight ?? prev.weight,      // keep 0s intact
                shipmentStatus: data.data.shipmentStatus ?? prev.shipmentStatus,
                trackingNumber: data.data.trackingNumber ?? prev.trackingNumber,
            }));
            setImageItems(data?.data?.images.filter((item) => item.label === 'Image'));
            setDocItems(data?.data?.images.filter((item) => item.label === 'Document'));
        }

        if (data?.data?.weight !== undefined) {
            setEditData(prev => ({ ...prev, weight: Number(data.data.weight) }));
        }
    }, [data?.data, data?.data?.weight]);

    const isPremium =
        data?.data?.user?.userMemberships[0]?.membership?.membershipType === 'free' ? false : true;

    useEffect(() => {
        if (editData.status === 'Delivered' && editData.shipmentStatus !== 'Delivered') {
            setEditData((prev) => ({
                ...prev,
                shipmentStatus: 'Delivered',
            }));
        }
    }, [editData.status]);

    useEffect(() => {
        if (
            editData.status !== 'Delivered' &&
            data?.data?.shipmentStatus &&
            editData.shipmentStatus === 'Delivered'
        ) {
            setEditData((prev) => ({
                ...prev,
                shipmentStatus: data?.data?.shipmentStatus || null,
            }));
        }
    }, [editData.status, data]);

    const {
        data: parcelLogsData,
        error: parcelLogsError,
        isLoading: isParcelLogsLoading,
        refetch: refetchParcelLogs,
    } = useGetParcelLogsQuery({ parcelId: selectedPid });

    const EventTypes = [
        'At Warehouse',
        'Consolidated',
        'Dispatched from Warehouse',
        'In-Transit',
        'At Customs',
        'Received at Local Facility',
        'Out for Delivery',
        'Forwarded for Delivery',
        'Delivered',
    ];

    const getFiltredEventTypes = () => {
        const logArr = parcelLogsData?.data;
        console.log(logArr, "LogArr");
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
    getFiltredEventTypes();
    const handleSubmit = async () => {
        // Validate weight when changing status from "incoming" to "at warehouse"
        const originalStatus = data?.data?.status?.toLowerCase();
        const newStatus = editData?.status?.toLowerCase();

        if (originalStatus === 'incoming' && newStatus === 'at warehouse') {
            if (!editData.weight || editData.weight === 0) {
                errorNotification('Weight is required when changing status from Incoming to At Warehouse. Payment calculation depends on parcel weight.');
                return;
            }
        }

        // FRONTEND VALIDATION: Enforce proper status transitions
        if (newStatus && originalStatus !== newStatus) {
            // Cannot update to "At Warehouse" unless current status is "Incoming"
            if (newStatus === 'at warehouse' && originalStatus !== 'incoming') {
                errorNotification('Parcel can only be moved to "At Warehouse" from "Incoming" status');
                return;
            }
            
            // Cannot update to "Dispatched" unless current status is "At Warehouse"
            if (newStatus === 'dispatched' && originalStatus !== 'at warehouse') {
                errorNotification('Parcel can only be dispatched when status is "At Warehouse"');
                return;
            }
            
            // Cannot update to "Delivered" unless current status is "Dispatched"
            if (newStatus === 'delivered' && originalStatus !== 'dispatched') {
                errorNotification('Parcel can only be delivered when status is "Dispatched"');
                return;
            }
        }

        // const editedData = { ...editData }; // make a copy if you don't want to mutate the original

        // Compare with original data to only keep changed fields
        const editedData = {};
        for (const key in editData) {
            if (editData[key] !== data?.data?.[key]) {
                editedData[key] = editData[key];
            }
        }

        if (!isTrackingNumberEditable(data?.data?.shipmentStatus) && !isTrackingNumberEditable(editData.shipmentStatus)) {
            delete editedData.trackingNumber;
        }

        const newShipmentStatus = editData?.shipmentStatus?.toLowerCase();

        if (newShipmentStatus === "delivered") {
            editedData.status = "Delivered";
        }


        const payloadWithFiles = {
            ...editedData,
            images: [...newUploadedImages, ...newUploadedDOocs],
        };

        try {
            const response = await editParcel({
                parcelId: selectedPid,
                data: payloadWithFiles,
            }).unwrap();
            handleCancel();
            console.log(response);
            successNotification(response?.message || 'Parcel updated successfully');
            setEditData({
                carrier: null,
                status: null,
                storeLocation: null,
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
                    const newDoc = {
                        imageUrl: response?.data,
                        name: file.name,
                        label: 'Document',
                    };
                    setDocItems((prev) => [...prev, newDoc]);
                    setNewUploadedDocs((prev) => [...prev, newDoc]);
                } else {
                    const newImage = {
                        imageUrl: response?.data,
                        name: file.name,
                        label: 'Image',
                    };
                    setImageItems((prev) => [...prev, newImage]);
                    setNewUploadedImages((prev) => [...prev, newImage]);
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
        });

        if (isDoc) {
            setDocItems((prev) => prev.filter((_, i) => i !== index));
        } else {
            setImageItems((prev) => prev.filter((_, i) => i !== index));
        }
    };

    const [weightError, setWeightError] = useState('');
    const [actualWeightError, setActualWeightError] = useState('');

    const handleWeightChange = (value) => {
        if (value > 30) {
            setWeightError('Number cannot be greater than 30');
        } else {
            setWeightError('');
        }
        setEditData({ ...editData, weight: value });
    };

    const isTrackingNumberEditable = (status) => ["In Transit", "Out For Delivery"].includes(status);


    const handleActualWeightChange = (value) => {
        if (value > 30) {
            setActualWeightError('Number cannot be greater than 30');
        } else {
            setActualWeightError('');
        }
        setEditData({ ...editData, actualWeight: value });
    };

    if (!selectedPid) return <div>Parcel ID not provided.</div>;

    const handleCreateLog = () => {
        form.validateFields()
            .then((values) => {
                const payload = {
                    event: values.event,
                    description: values.description,
                    metadata: { info: values.extraInfo },
                    ...(editLogData ? {} : { parcelId: selectedPid }),
                };

                if (editLogData) {
                    editParcelLog({
                        id: editLogData.id,
                        data: payload,
                    })
                        .unwrap()
                        .then(() => {
                            successNotification('Log Updated successfully');
                            form.resetFields();
                            setIsLogModalOpen(false);
                            setEditLogData(null);
                            refetchParcelLogs();
                        })
                        .catch((err) => {
                            console.error('Create log failed:', err);
                            errorNotification('Failed to create log');
                        });
                } else {
                    createParcelLog(payload)
                        .unwrap()
                        .then(() => {
                            successNotification('Log created successfully');
                            form.resetFields();
                            setIsLogModalOpen(false);
                            refetchParcelLogs();
                        })
                        .catch((err) => {
                            console.error('Create log failed:', err);
                            errorNotification('Failed to create log');
                        });
                }
            })
            .catch((info) => {
                console.log('Validate Failed:', info);
            });
    };
    useEffect(() => {
        if (editLogData) {
            form.setFieldsValue({
                event: editLogData.event,
                description: editLogData.description,
                extraInfo: editLogData?.metadata?.info || '',
            });
        } else {
            form.resetFields();
        }
    }, [editLogData, form]);

    console.log("IsParcelLoading", isParcelInLoading);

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

    const availableStatusOptions = (() => {
        const currentStatus = data?.data?.status;
        let options = statusOptions;
        
        // Apply flow restrictions - disable options that skip steps
        options = options.map(opt => {
            let disabled = false;
            
            // If current status is "Incoming"
            if (currentStatus === 'Incoming') {
                // Can only go to "At Warehouse" or "Cancelled", disable "Dispatched" and "Delivered"
                if (opt.value === 'Dispatched' || opt.value === 'Delivered') {
                    disabled = true;
                }
            }
            
            // If current status is "At Warehouse"
            if (currentStatus === 'At Warehouse') {
                // Can only go to "Dispatched" or "Cancelled", disable "Delivered" and "Incoming"
                if (opt.value === 'Delivered' || opt.value === 'Incoming') {
                    disabled = true;
                }
            }
            
            // If current status is "Dispatched"
            if (currentStatus === 'Dispatched') {
                // Can only go to "Delivered", disable others
                if (opt.value === 'Cancelled' || opt.value === 'At Warehouse' || opt.value === 'Incoming') {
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
                        title="Parcel ID"
                        value={`${data?.data?.parcelId}`}
                    />
                    <DynmicBoderCard
                        copy={true}
                        title="User Name"
                        value={data?.data?.user?.fullName}
                    />
                    <DynmicBoderCard
                        copy={true}
                        title="Parcel Type"
                        value="Standalone"
                    />
                    {/* <DynmicBoderCard
                        copy={true}
                        title="Tracking Number"
                        value={data?.data?.trackingNumber}
                    /> */}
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
                                // defaultValue={data?.data?.trackingNumber || ''}
                                value={editData?.trackingNumber}
                                onChange={(e) =>
                                    setEditData({
                                        ...editData,
                                        trackingNumber: e.target.value,
                                    })
                                }
                                rootClassName="rounded-md h-[3.125rem]"
                                placeholder="Tracking Number"
                                className={inputClass}
                                disabled={!isTrackingNumberEditable(data?.data?.shipmentStatus) && !isTrackingNumberEditable(editData?.shipmentStatus)}
                            />

                        </div>
                    )}
                </div>
                {/* <-------------------lower ------------------------> */}
                <div className="flex w-full justify-between">
                    {!isEdit ? (
                        <>
                            <DynmicBoderCard
                                copy={true}
                                title="Carrier"
                                value={data?.data?.carrier}
                            />
                            <DynmicBoderCard
                                copy={false}
                                title="Status"
                                customComponent={<StatusCard value={data?.data?.status} />}
                            />
                            <DynmicBoderCard
                                copy={false}
                                title="Storage Location"
                                value={data?.data?.storeLocation || '-'}
                            />
                        </>
                    ) : (
                        <>
                            <div className="flex flex-col w-full justify-center p-6 border-r border-stroke">
                                <div className="text-lightGray text-xs mb-2">Carrier</div>
                                <Input
                                    rootClassName="rounded-md h-[3.125rem]"
                                    placeholder="Carrier"
                                    className={inputClass}
                                    defaultValue={data?.data?.carrier || ''}
                                    onChange={(e) =>
                                        setEditData({
                                            ...editData,
                                            carrier: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="flex flex-col w-full justify-center p-6 border-r border-stroke">
                                <div className="text-lightGray text-xs mb-2">Status</div>
                                <Select
                                    placeholder="Status"
                                    className="custom-select"
                                    popupClassName="custom-select-dropdown"
                                    defaultValue={data?.data?.status || ''}
                                    onChange={(value) =>
                                        setEditData({
                                            ...editData,
                                            status: value,
                                        })
                                    }
                                    options={availableStatusOptions}
                                />
                            </div>
                            {(editData?.status === 'Dispatched' ||
                                editData?.status === 'Delivered') && (
                                    <div className="flex flex-col w-full justify-center p-6 border-r border-stroke">
                                        <div className="text-lightGray text-xs mb-2">
                                            Shipment Status
                                        </div>
                                        <Select
                                            disabled={editData?.status === 'Delivered'}
                                            value={
                                                editData?.status === 'Delivered'
                                                    ? 'Delivered'
                                                    : editData?.shipmentStatus ?? ''
                                            }
                                            placeholder="Shipment Status"
                                            className="custom-select"
                                            popupClassName="custom-select-dropdown"
                                            defaultValue={data?.data?.shipmentStatus || ''}
                                            onChange={(value) =>
                                                setEditData({
                                                    ...editData,
                                                    shipmentStatus: value,
                                                })
                                            }
                                            options={shipmentStatusOptions}
                                        />
                                    </div>
                                )}
                            <div className="flex flex-col w-full justify-center p-6 border-r border-stroke">
                                <div className="text-lightGray text-xs mb-2">Storage Location</div>
                                <Input
                                    defaultValue={data?.data?.storeLocation || ''}
                                    onChange={(e) =>
                                        setEditData({
                                            ...editData,
                                            storeLocation: e.target.value,
                                        })
                                    }
                                    rootClassName="rounded-md h-[3.125rem]"
                                    placeholder="Storage Location"
                                    className={inputClass}
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Additional requests */}
            {(data?.data?.removeTags || data?.data?.removeBoxes || data?.data?.markAsGift) && (
                <>
                    <div className="text-sm font-semibold mb-4">Additional requests</div>
                    {/* the grid count dynamic class is just a work around to meet dead lines try using flex properly  */}
                    <div className={`border border-stroke rounded-2xl mb-6 grid ${tagsGridColsClass}`}>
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

            <div className="text-sm font-semibold mb-4">Package Dimension and Weight</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="flex flex-col">
                    <label className="text-lightGray text-xs mb-2">Length</label>
                    <InputNumber
                        min={0}
                        value={editData?.length}
                        onChange={(value) => setEditData({ ...editData, length: value })}
                        disabled={!isEdit || editData?.status === 'Incoming'}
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
                        disabled={!isEdit || editData?.status === 'Incoming'}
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
                        disabled={!isEdit || editData?.status === 'Incoming'}
                        className={`rounded-md w-full h-[3.125rem] ${inputClass}`}
                        controls={true}
                    />
                </div>
                <div className="flex flex-col">
                    <label className="text-lightGray text-xs mb-2">Package Weight (Kg)</label>

                    <div>
                        {data?.data?.weight && <Form.Item
                            name="weight"
                            rules={[
                                { required: true, message: 'Please input the package weight!' },
                                { type: 'number', min: 0, message: 'Weight must be a positive number!' },
                            ]}
                        >
                            <InputNumber
                                min={0}
                                defaultValue={data?.data?.weight}
                                value={Number(editData?.weight) || 0}   // controlled by state
                                onChange={handleWeightChange}
                                disabled={!isEdit || editData?.status === 'Incoming'}
                                className={`rounded-md !w-full h-[3.125rem] ${inputClass} ${weightError ? 'border-red-500' : ''}`}
                                controls
                            />
                        </Form.Item>}


                        {!data?.data?.weight && <Form.Item
                            name="weight"
                            rules={[
                                { required: true, message: 'Please input the package weight!' },
                                { type: 'number', min: 0, message: 'Weight must be a positive number!' },
                            ]}
                        >
                            <InputNumber
                                min={0}
                                defaultValue={data?.data?.weight}
                                value={Number(editData?.weight) || 0}   // controlled by state
                                onChange={handleWeightChange}
                                disabled={!isEdit || editData?.status === 'Incoming'}
                                className={`rounded-md !w-full h-[3.125rem] ${inputClass} ${weightError ? 'border-red-500' : ''}`}
                                controls
                            />
                        </Form.Item>}



                        {/* <Form.Item
                            name="weight"
                            rules={[
                                { required: true, message: 'Please input the package weight!' },
                                {
                                    type: 'number',
                                    min: 0,
                                    message: 'Weight must be a positive number!',
                                },
                            ]}
                        >
                            <InputNumber
                                required={true}
                                min={0}
                                value={editData.weight}
                                onChange={handleWeightChange}
                                disabled={!isEdit || editData?.status === 'Incoming'}
                                className={`rounded-md !w-full h-[3.125rem] ${inputClass} ${weightError ? 'border-red-500' : ''}`}
                                controls={true}
                            />
                        </Form.Item> */}
                        {weightError && <p className="text-red-500 text-sm mt-1">{weightError}</p>}
                    </div>
                </div>
            </div>

            {/* bottom section */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                {/* photos */}
                {editData?.status !== 'Incoming' && (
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
                                            } ${imageItems.length >= 2 && !isPremium ? 'opacity-65' : ''
                                            } `}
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
                                            onClick={() =>
                                                handleDeleteFiles(i, false, item?.id)
                                            }
                                            className={`absolute right-2 top-2 border-[1px] border-stroke rounded-lg bg-white py-2 px-3 ${isEdit
                                                ? 'cursor-pointer'
                                                : 'cursor-no-drop opacity-80'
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
                                    htmlFor={
                                        isEdit && !isPhotoUploading ? 'image-upload' : undefined
                                    }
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
                )}

                <div className="col-span-1 flex flex-col gap-4">
                    {/* documents */}
                    {editData?.status !== 'Incoming' && (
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
                                            className={`w-fit border-[1px] border-stroke rounded-lg p-3 text-white bg-primaryDark text-xs font-normal mb-6 ${isEdit
                                                ? 'cursor-pointer'
                                                : 'cursor-no-drop opacity-50'
                                                } ${docItems.length >= 2 && !isPremium
                                                    ? 'opacity-65'
                                                    : ''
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
                                                    onClick={() =>
                                                        handleDeleteFiles(i, true, item?.id)
                                                    }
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
                                                    Upload Document{' '}
                                                    <UploadOutlined className="pl-1" />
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
                    )}

                    {/* parcel history */}
                    <div className="p-6 col-span-1 border-[1px] border-stroke rounded-lg">
                        <div className="flex justify-between items-center mb-4">
                            <div className="text-sm font-semibold ">
                                Parcel History & Activity Log
                            </div>
                            <Button
                                disabled={!isEdit || editData.status === 'Incoming'}
                                onClick={() => {
                                    setIsLogModalOpen(true);
                                }}
                                className='cursor-pointer'
                            >
                                Create Log
                            </Button>
                        </div>

                        <div className="flex gap-2 px-4 py-2 text-sm border-b-[1px] border-stroke">
                            <h6 className="w-1/3">Date & Time</h6>
                            <h6 className="w-1/4">Event</h6>
                            <h6 className="w-1/4">Description</h6>
                            <h6 className="w-1/4">Edit Log</h6>
                        </div>
                        {parcelLogsData?.data?.length > 0
                            ? parcelLogsData.data.map((log, index) => (
                                <div
                                    key={index}
                                    className="flex gap-2 p-4 text-sm text-lightGray font-semibold border-b-[1px] border-stroke"
                                >
                                    <h6 className="w-1/3">
                                        {moment.utc(log.createdAt).format('DD/MM/YYYY HH:mm')}
                                    </h6>
                                    <h6 className="w-1/4">{log.event}</h6>
                                    <h6 className="w-1/4">{log.description}</h6>
                                    <div className="w-1/4">
                                        <Button
                                            onClick={() => {
                                                setEditLogData(log);
                                                setIsLogModalOpen(true);
                                            }}
                                            icon={<EditOutlined />}
                                        >
                                            Edit
                                        </Button>
                                    </div>
                                </div>
                            ))
                            : !isLoading && (
                                <div className="p-4 text-sm text-gray-400">No logs found.</div>
                            )}
                    </div>
                </div>
            </div>
            {/* Log Modal (replaced) */}
            <CreateLogModal
                open={isLogModalOpen}
                onCancel={() => {
                    setIsLogModalOpen(false);
                    setEditLogData(null);
                }}
                onSubmit={(values) => {
                    const payload = {
                        event: values.event,
                        description: values.description,
                        metadata: { info: values.extraInfo },
                        ...(editLogData ? {} : { parcelId: selectedPid }),
                    };
                    if (editLogData) {
                        editParcelLog({
                            id: editLogData.id,
                            data: payload,
                        })
                            .unwrap()
                            .then(() => {
                                successNotification('Log Updated successfully');
                                form.resetFields();
                                setIsLogModalOpen(false);
                                setEditLogData(null);
                                refetchParcelLogs();
                            })
                            .catch((err) => {
                                console.error('Create log failed:', err);
                                errorNotification('Failed to create log');
                            });
                    } else {
                        createParcelLog(payload)
                            .unwrap()
                            .then(() => {
                                successNotification('Log created successfully');
                                form.resetFields();
                                setIsLogModalOpen(false);
                                refetchParcelLogs();
                            })
                            .catch((err) => {
                                console.error('Create log failed:', err);
                                errorNotification('Failed to create log');
                            });
                    }
                }}
                initialValues={editLogData}
                eventOptions={getFiltredEventTypes().map((event) => ({
                    value: event == "Consolidated" ? "Consolidate" : event,
                    label: event,
                }))}
                title={editLogData ? 'Edit Log' : 'Create Log'}
                okText={editLogData ? 'Update Log' : 'Create Log'}
                cancelText="Cancel"
                loading={false}
                form={form}
            />
            {/* action buttons */}

            <div className="flex justify-end gap-2 border-t-[1px] border-stroke px-6 pt-6">
                <ExportParcelInvoiceButton
                    selectedParcelId={selectedPid}
                    needInvoice={
                        editData?.status === 'Dispatched' || editData?.status === 'Delivered'
                    }
                />
                {/* <button className="w-fit border-[1px] border-stroke rounded-lg p-3 text-sm font-normal cursor-pointer mb-6">
                    Deconsolidate
                </button> */}
                <SaveButton
                    disabled={!isEdit || isParcelEditing}
                    onClick={handleSubmit}
                    className={`w-fit border-[1px] border-stroke rounded-lg p-3 ${isEdit ? 'bg-primaryDark text-white' : 'text-lightGray bg-bg'
                        } text-sm font-normal cursor-pointer mb-6`}
                    isLoading={isParcelEditing}

                >
                    Save Changes {!isParcelEditing && <CheckOutlined className="pl-1" />}
                </SaveButton>

                {/* <Button onClick={handleDownload} type="secondary" className="h-fit !text-black-500">
                            {needInvoice? "Export Invoice" : "Export Parcel Detail"}
                        </Button> */}
            </div>
        </Modal>
    );
};

export default NonConsolidatedParcel;
