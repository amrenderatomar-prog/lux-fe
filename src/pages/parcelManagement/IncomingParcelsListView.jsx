import React, { useState } from 'react';
import { Table } from 'antd';
import { STATUS_COLOR } from '../../lib/tableConstent';
import Label from '../../components/common/Labels/Labels';
import updateKeyName from '../../lib/updateKeyName';
import formatDate from '../../services/helper';

// ⬇️ Helper component for Show More / Show Less
const ProductNameCell = ({ customs = [] }) => {
    const [expanded, setExpanded] = useState(false);
    const visibleItems = expanded ? customs : customs.slice(0, 2);
    const remaining = customs.length - 2;

    return (
        <div className="flex flex-col gap-1">
            {visibleItems.map((item, index) => (
                <span
                    key={index}
                    className="text-sm font-semibold"
                >
                    {item.itemName}
                </span>
            ))}
            {customs.length > 2 && (
                <button
                    className="text-black text-xs mt-1 w-fit"
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent row click
                        setExpanded(!expanded);
                    }}
                >
                    {expanded ? 'Show less' : `Show more (+${remaining})`}
                </button>
            )}
        </div>
    );
};

const IncomingParcelsListView = ({
    isDelivered,
    parcelData,
    setIsViewPackage,
    setSelectedParcel,
    currentFilter
}) => {
    console.log('parcelData', parcelData);
    const columns = [
        {
            title: 'Product Name',
            dataIndex: 'productName',
            key: 'productName',
            render: (_, record) => <ProductNameCell customs={record?.data?.customs} />,
        },
        {
            title: 'Store Name',
            dataIndex: 'storeName',
            key: 'storeName',
        },  
        {
            title: 'Tracking Number',
            dataIndex: 'trackingNumber',
            key: 'trackingNumber',
        },
        {
            title: isDelivered ? 'Delivered At' : 'Created At',
            key: 'arrivalDate',
            render: (_, record) => {
                const date = record.arrivalDate;
                return formatDate(date);
            },
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Label
                    variant="div"
                    status={status?.toLowerCase()}
                >
                    {updateKeyName(status?.toLowerCase())}
                </Label>
            ),
        },
    ];

    const usersData =
        parcelData?.length > 0 &&
        parcelData?.map((item) => ({
            storeName: item?.storeName,
            trackingNumber: item?.trackingNumber,
            arrivalDate: item?.arrivalDate,
            deliveryDate: item?.deliveryDate,
            status: item?.status,
            data: item,
        }));

    const handleViewPackage = (data) => {
        setIsViewPackage(true);
        setSelectedParcel(data);
    };

    console.log('parcelData', parcelData);
    return (
        <div>
            {/* recent filters */}
            <div className="text-lightGray text-xs flex gap-4 items-center mb-6 overflow-x-auto">
                <h6 className="text-nowrap">Recent Filter:</h6>
                <div className="flex gap-2">
                    <div className="border-[1px] border-stroke rounded-sm py-2 px-3 font-medium text-nowrap">
                        Sort By: {currentFilter.sortBy==="name"?"Store Name":currentFilter.sortBy}
                    </div>
                    <div className="border-[1px] border-stroke rounded-sm py-2 px-3 font-medium text-nowrap">
                        Sort Order: {currentFilter.sortOrder}
                    </div>
                    
                </div>
            </div>

            {/* user list table */}
            <div className="mb-6 overflow-x-auto">
                <Table
                    columns={columns}
                    dataSource={usersData}
                    pagination={false}
                    bordered={false}
                    rowHoverable={true}
                    onRow={(record, rowIndex) => ({
                        onClick: () => handleViewPackage(record?.data),
                    })}
                    scroll={{ x: 'max-content' }}
                />
            </div>
        </div>
    );
};

export default IncomingParcelsListView;
