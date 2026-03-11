import React, { useState, useCallback } from 'react';
import { Table, Checkbox, Input, Space } from 'antd';
import { debounce } from 'lodash';
import { useGetWarehouseAddressesQuery } from '../../pages/usersPage/feature/userApi';
import { useGetCombineParcelQuery } from '../../pages/parcelManagement/feature/parcelApi';
import CopyComponent from '../ui/CopyComponent';

const ParcelTable = ({ selectedUser, selectedKeys, setSelectedKeys, onDataLoad }) => {
    const { data: warehouseData } = useGetWarehouseAddressesQuery();
    const [selectedWarehouse, setSelectedWarehouse] = useState(0);

    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const warehouseId = warehouseData?.data?.[selectedWarehouse]?.id;

    const {
        data,
        error,
        isLoading: loadingTable,
        isFetching,
    } = useGetCombineParcelQuery(
        { search: debouncedSearch, userId: selectedUser?.id, warehouseId },
        { skip: !selectedUser?.id },
    );

    // Pass parcel data to parent when it loads or changes
    React.useEffect(() => {
        if (data?.data && onDataLoad) {
            onDataLoad(data.data);
        }
    }, [data, onDataLoad]);

    // Debounced search handler

    const debouncedSearchHandler = useCallback(
        debounce((value) => {
            setDebouncedSearch(value);
        }, 500),
        [],
    );
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        debouncedSearchHandler(value);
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
            dataIndex: 'id',
            render: (data) => (
                <Space>
                    <span>PCL-{data}</span>
                    <CopyComponent text={`PCL-${data}`} />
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
        <div>
            <Input.Search
                placeholder="Search"
                onChange={handleSearchChange}
                style={{ marginBottom: 16, width: 300 }}
                value={searchTerm}
            />

            <div className="bg-bg rounded-lg p-1 flex overflow-x-auto mb-4">
                {warehouseData?.data?.map((option, index) => (
                    <div
                        key={index}
                        onClick={() => setSelectedWarehouse(index)}
                        className={`flex gap-1 items-center text-xs cursor-pointer rounded-sm p-2 ${
                            selectedWarehouse === index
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
    );
};

export default ParcelTable;
