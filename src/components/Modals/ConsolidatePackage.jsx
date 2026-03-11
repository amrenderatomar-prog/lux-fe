import { Checkbox, Form, Modal, Space, Table } from 'antd';
import { useEffect, useState } from 'react';
import { useGetWarehouseAddressesQuery } from '../../pages/usersPage/feature/userApi';
import {
    useAdminCombineParcelsPostMutation,
    useGetCombineParcelListQuery,
    useGetCombineParcelQuery,
} from '../../pages/parcelManagement/feature/parcelApi';
import { errorNotification, successNotification } from './notifications';
import CopyComponent from '../ui/CopyComponent';

const ConsolidatePackage = ({ isModalOpen, handleCancel, initialData = {} }) => {
    const [form] = Form.useForm();
    const [selectedKeys, setSelectedKeys] = useState(initialData?.parcelIds || []);

    useEffect(() => {
        if (initialData?.parcelIds) {
            setSelectedKeys(initialData?.parcelIds);
        }
    }, [initialData?.parcelIds]);

    const [
        combineParcelsPost,
        { error: CombineParcelsError, isLoading: isCombineParcelsLoading, isSuccess },
    ] = useAdminCombineParcelsPostMutation();
    const {
        data,
        error,
        isLoading: loadingTable,
        isFetching,
        refetch,
    } = useGetCombineParcelQuery(
        { userId: initialData?.userId, warehouseId: initialData?.warehouseId },
        { skip: !initialData?.warehouseId },
    );

    useEffect(() => {
        if (isModalOpen) {
            refetch();
        }
    }, [isModalOpen, refetch]);

    const { data: warehouseData } = useGetWarehouseAddressesQuery();
    const handleCombine = async () => {
        try {
            // FRONTEND VALIDATION: Check if any selected parcels are not "At Warehouse"
            const selectedParcels = data?.data?.filter(parcel => selectedKeys.includes(parcel.id)) || [];
            const parcelsNotAtWarehouse = selectedParcels.filter(
                parcel => parcel.status?.toLowerCase() !== 'at warehouse'
            );
            
            if (parcelsNotAtWarehouse.length > 0) {
                const invalidParcelIds = parcelsNotAtWarehouse.map(p => p.parcelId || p.id).join(', ');
                errorNotification(
                    `Cannot combine parcels. Only parcels with "At Warehouse" status can be combined. Invalid parcels: ${invalidParcelIds}`
                );
                return;
            }

            // FRONTEND VALIDATION: Minimum 2 parcels required
            if (selectedKeys.length < 2) {
                errorNotification('Please select at least 2 parcels to combine');
                return;
            }

            const payload = {
                parcelIds: selectedKeys,
                userId: initialData?.userId,
            };

            const response = await combineParcelsPost(payload).unwrap();
            if (response?.message === 'Parcels combined successfully') {
                setSelectedKeys([]);
                successNotification(response?.message);
                handleCancel();
            }
        } catch (err) {
            errorNotification(err?.data?.message || 'An error occurred while combining parcels.');
        }
    };

    const columns = [
        {
            title: '',
            dataIndex: 'selected',
            render: (_, record) => (
                <Checkbox
                    className="custom-rounded-checkbox"
                    checked={selectedKeys.includes(record.id)}
                    onChange={(e) => {
                        const newSelected = e.target.checked
                            ? [...selectedKeys, record.id]
                            : selectedKeys.filter((id) => id !== record.id);
                        setSelectedKeys(newSelected);
                    }}
                />
            ),
        },
        {
            title: 'Parcel ID',
            dataIndex: 'parcelId',
            render: (data) => (
                <Space>
                    <span>{data}</span>
                    <CopyComponent text={`${data}`} />
                </Space>
            ),
        },
        {
            title: 'Original Tracking Number',
            dataIndex: 'trackingNumber',
            render: (text) => (
                <Space>
                    <span>{text}</span>
                    <CopyComponent text={text} />
                </Space>
            ),
        },
        {
            title: 'Weight',
            dataIndex: 'weight',
            render: (text) => <span>{text?.weight || '-'}</span>,
        },
    ];

    return (
        <Modal
            title="Combine Multiple Parcel"
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            centered
            className="antModal"
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleCombine}
                className="text-b2 max-md:text-m2 flex flex-col gap-5"
            >
                <div className="p-6 space-y-6">
                    {/* User & Order Information */}
                    <div>
                        <h3 className="text-sm font-semibold text-primaryDark mb-4">
                            User Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="text-sm text-lightGray block mb-1">User ID</label>
                                <input
                                    disabled
                                    className="bg-bg p-4 rounded-lg w-full outline-none"
                                    value={initialData?.userId}
                                />
                            </div>
                            <div>
                                <label className="text-sm text-lightGray block mb-1">
                                    User Name (Auto Generated)
                                </label>
                                <input
                                    disabled
                                    className="bg-bg p-4 rounded-lg w-full outline-none"
                                    value={initialData?.userName}
                                />
                            </div>
                            <div>
                                <label className="text-sm text-lightGray block mb-1">
                                    Email (Auto Generated)
                                </label>
                                <input
                                    disabled
                                    className="bg-bg p-4 rounded-lg w-full outline-none"
                                    value={initialData?.email}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Packages */}
                    <div>
                        <div className="bg-bg rounded-lg p-1 flex overflow-x-auto mb-4">
                            {warehouseData?.data?.map((option, index) => (
                                <div
                                    key={index}
                                    className={`flex gap-1 items-center text-xs cursor-pointer rounded-sm p-2 ${
                                        initialData?.warehouseId === option.id
                                            ? 'font-semibold text-primaryDark bg-white border-[1px] border-stroke'
                                            : 'text-lightGray'
                                    }`}
                                >
                                    <h5
                                        className="text-nowrap"
                                        key={option.id}
                                    >
                                        {option.country} Warehouse
                                    </h5>
                                </div>
                            ))}
                        </div>

                        <Table
                            columns={columns}
                            dataSource={data?.data}
                            pagination={false}
                            rowKey="key"
                            loading={loadingTable || isFetching}
                        />
                    </div>
                </div>

                <div className="flex justify-end border-t-[1px] border-stroke pt-6 gap-2">
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-primaryDark"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-white bg-primaryDark"
                    >
                        Combine Parcels
                    </button>
                </div>
            </Form>
        </Modal>
    );
};

export default ConsolidatePackage;
