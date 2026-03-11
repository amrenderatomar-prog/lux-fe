import React, { useState } from 'react';
import { Modal, Form, Input, Button, Select, DatePicker } from 'antd';
import { useParcelsMutation } from '../../pages/MyParcels/feature/myParcelsApi';
import { useGetParcelManagementQuery } from '../../pages/parcelManagement/feature/parcelApi';

const labelClass = 'text-xs text-lightGray';

const NewTrackingEntry = ({ isModalOpen, handleOk = () => {}, handleCancel = () => {} }) => {
    const [form] = Form.useForm();
    const [parcelApi, { isLoading: isParcelAdding }] = useParcelsMutation();
    const [parcelSearch, setParcelSearch] = useState('');
    const {
        data: parcelsData,
        isLoading,
        error,
        isError,
        refetch,
    } = useGetParcelManagementQuery({
        page: 1,
        limit: 20000,
        search: parcelSearch,
        status: 'At Warehouse',
    });

    const handleGenerateCode = async (values) => {
        try {
            const payload = {
                data: {
                    trackingNumber: values.tracking_number,
                    // parcelId: values.parcel_ID,
                    carrier: values.carrier,
                    shipmentStatus: values.shipmentStatus,
                    // Add other fields as needed
                },
                params: {
                    id: values.parcel_ID,
                },
            };
            await parcelApi(payload).unwrap();
            // Optionally show a success message
            handleCancel();
        } catch (error) {
            // Optionally show an error message
            console.error('Failed to add tracking entry:', error);
        }
    };

    // Build parcel options
    const parcelOptions = (parcelsData?.data?.parcels || []).map((parcel) => ({
        value: parcel.id,
        // label: `#${parcel.id} - ${parcel.trackingNumber || 'No Tracking'}`,
        label: `${parcel.id} - ${parcel.parcelName ?? ''}`,
    }));

    return (
        <Modal
            title={
                <h2 className="text-base font-semibold text-primaryDark">Add New Tracking Entry</h2>
            }
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            centered
            width={800}
        >
            <Form
                form={form}
                onFinish={handleGenerateCode}
                layout="vertical"
                requiredMark={false}
                initialValues={{
                    tracking_number: '',
                    parcel_ID: '',
                    discountType: 'Percentage',
                    discountValue: '10%',
                    applicableTo: 'Shipping Fees',
                    minimumOrderValue: '$50',
                    maximumDiscountCap: '$500',
                    usageLimit: '5000',
                    shipmentStatus: 'Out for Delivery',
                    carrier: 'DHL',
                }}
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                    <Form.Item
                        label={<span className={labelClass}>Tracking Number</span>}
                        name="tracking_number"
                        rules={[
                            {
                                required: true,
                                message: 'Tracking Number is required',
                            },
                        ]}
                    >
                        <Input
                            rootClassName="rounded-md h-[3.125rem]"
                            style={{
                                backgroundColor: '#F7F8F8',
                                color: '#1F2223',
                                fontWeight: 500,
                                border: 'none',
                            }}
                        />
                    </Form.Item>

                    <Form.Item
                        label={<span className={labelClass}>Parcel ID</span>}
                        name="parcel_ID"
                        className="custom-select"
                        popupClassName="custom-select-dropdown"
                        rules={[
                            {
                                required: true,
                                message: 'Parcel ID is required',
                            },
                        ]}
                    >
                        <Select
                            showSearch
                            placeholder="Search Parcel ID"
                            optionFilterProp="label"
                            filterOption={false}
                            onSearch={(val) => setParcelSearch(val)}
                            loading={isLoading}
                            options={parcelOptions}
                            notFoundContent={isLoading ? 'Loading...' : 'No parcels found'}
                        />
                    </Form.Item>

                    {/* <Form.Item
                        label={<span className={labelClass}>User Name</span>}
                        name="user_name"
                        rules={[
                            {
                                required: true,
                                message: 'User Name are required',
                            },
                        ]}
                    >
                        <Select
                            defaultValue="John Doe"
                            className="custom-select"
                            popupClassName="custom-select-dropdown"
                            options={[
                                {
                                    value: 'John Doe',
                                    label: 'John Doe',
                                },
                                { value: 'John ', label: 'John ' },
                                {
                                    value: 'Free Shipping',
                                    label: 'Free Shipping',
                                },
                            ]}
                        />
                    </Form.Item> */}
                    <Form.Item
                        label={<span className={labelClass}>Carrier</span>}
                        name="carrier"
                        rules={[
                            {
                                required: true,
                                message: 'Carrier are required',
                            },
                        ]}
                    >
                        <Select
                            defaultValue="DHL"
                            className="custom-select"
                            popupClassName="custom-select-dropdown"
                            options={[
                                'Royal Mail',
                                'Amazon Logistics',
                                'Evri',
                                'DHL',
                                'DPD',
                                'UPS',
                                'Yodel',
                                'Parcelforce Worldwide',
                                'FedEx',
                                'APC Overnight',
                                'USPS',
                                'OnTrac / LaserShip',
                                'GLS',
                                'Lone Star Overnight',
                                'Better Trucks',
                                'India Post',
                                'Blue Dart',
                                'Delhivery',
                                'DTDC',
                                'Ecom Express',
                                'Ekart Logistics',
                                'Xpressbees',
                                'Shadowfax',
                                'AllcargoGATI',
                                'Blinkit',
                                'Zepto',
                                'Porter',
                                'instamart',
                                'wefast',
                                'SF Express (SF Holding)',
                                'ZTO Express',
                                'YTO Express',
                                'STO Express',
                                'Yunda Express',
                                'China Post EMS',
                                'JD Logistics',
                                'Cainio (Alibaba)',
                                'Deppon Express',
                                'Best Express',
                                'Hongkong Post',
                                'SF Express',
                                'Kerry Express',
                                'Aramex',
                                'Lalamove',
                                'Yamota Transport',
                                'Sagawa Express',
                                'Chronopost',
                                'Colissimo',
                                'La Poste',
                                'PostNL',
                                'InPost',
                                'Correos',
                                'bpost',
                            ].map((v) => ({
                                value: v,
                                label: v,
                            }))}
                        />
                    </Form.Item>

                    {/* <------------------------------------------------------------------------------- */}
                    {/* <------------------------- Temp  remove for now --------------------------------- */}
                    {/* <Form.Item
                        label={<span className={labelClass}>Expiration Date</span>}
                        name="expirationDate"
                        rules={[
                            {
                                required: true,
                                message: 'Expiration Date is required',
                            },
                        ]}
                    >
                        <DatePicker
                            format="DD MMM, YYYY"
                            // className={`${inputClass} w-full`}
                            rootClassName="rounded-md h-[3.125rem]"
                            style={{
                                backgroundColor: '#F7F8F8',
                                color: '#1F2223',
                                fontWeight: 500,
                                width: '100%',
                                border: 'none',
                            }}
                        />
                    </Form.Item>

                    <Form.Item
                        label={<span className={labelClass}>Expected Delivery Date</span>}
                        name="expectedDeliveryDate"
                        rules={[
                            {
                                required: true,
                                message: 'Expected Delivery Date is required',
                            },
                        ]}
                    >
                        <DatePicker
                            format="DD MMM, YYYY"
                            // className={`${inputClass} w-full`}
                            rootClassName="rounded-md h-[3.125rem]"
                            style={{
                                backgroundColor: '#F7F8F8',
                                color: '#1F2223',
                                fontWeight: 500,
                                width: '100%',
                                border: 'none',
                            }}
                        />
                    </Form.Item> */}
                    {/* <------------------------------------------------------------- */}
                    <Form.Item
                        label={<span className={labelClass}>Shipment Status</span>}
                        name="shipmentStatus"
                        rules={[
                            {
                                required: true,
                                message: 'Shipment Status is required',
                            },
                        ]}
                    >
                        <Select
                            defaultValue="Out for Delivery"
                            className="custom-select"
                            popupClassName="custom-select-dropdown"
                            options={[
                                {
                                    value: 'Processing',
                                    label: 'Processing',
                                },
                                {
                                    value: 'Shipped',
                                    label: 'Shipped',
                                },
                                {
                                    value: 'Out for Delivery',
                                    label: 'Out for Delivery',
                                },
                            ]}
                        />
                    </Form.Item>
                </div>

                <div className="flex justify-end pt-6">
                    <button
                        htmlType="submit"
                        className="bg-primaryDark text-white p-3 rounded-lg cursor-pointer text-sm"
                        disabled={isParcelAdding}
                    >
                        {isParcelAdding ? 'Saving...' : 'Save & Notify User'}
                    </button>
                </div>
            </Form>
        </Modal>
    );
};

export default NewTrackingEntry;
