import React, { useState } from 'react';
import { Table, Space, Image } from 'antd';
import parcel1 from '../../assets/icons/parcel1.svg';
import parcel2 from '../../assets/icons/parcel2.svg';
import parcel3 from '../../assets/icons/parcel3.svg';
import CopyComponent from '../ui/CopyComponent';

const data = [
    {
        key: '1',
        // selected: true,
        image: parcel1, // Replace with actual image URL
        name: 'Creative Craft Studio 2450',
        parcelId: 'PCL-1234',
        trackingNumber: '2047598316',
        weight: '3kgs',
    },
    {
        key: '2',
        // selected: false,
        image: parcel2,
        name: 'Adventure Outdoor Gear 2230',
        parcelId: 'PCL-5678',
        trackingNumber: '7384921560',
        weight: '5kgs',
    },
    {
        key: '3',
        // selected: true,
        image: parcel3,
        name: 'FitLife Fusion 1678',
        parcelId: 'PCL-9101',
        trackingNumber: '5823749103',
        weight: '2kgs',
    },
];

const ParcelDetailPackageTable = () => {
    const [selectedKeys, setSelectedKeys] = useState(['1', '3']);

    const columns = [
        {
            // title: "Packages",
            render: (_, record) => (
                <Space>
                    <Image
                        width={40}
                        src={record.image}
                    />
                    <div>{record.name}</div>
                </Space>
            ),
        },
        {
            // title: "Parcel ID",
            dataIndex: 'parcelId',
            render: (text) => (
                <Space>
                    <span>{text}</span>
                    <CopyComponent text={text} />
                </Space>
            ),
        },
        {
            // title: "Original Tracking Number",
            dataIndex: 'trackingNumber',
            render: (text) => (
                <Space>
                    <span>{text}</span>
                    <CopyComponent text={text} />
                </Space>
            ),
        },
        {
            // title: "Weight",
            dataIndex: 'weight',
            render: (text) => <span>{text}</span>,
        },
    ];

    return (
        <div>
            {/* <Input.Search placeholder="Search" style={{ marginBottom: 16, width: 300 }} /> */}
            <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                rowKey="key"
            />
            {/* <Space style={{ marginTop: 16 }}>
        <Button>Cancel</Button>
        <Button>Save & Add Another</Button>
        <Button type="primary">Combine Parcels</Button>
      </Space> */}
        </div>
    );
};

export default ParcelDetailPackageTable;
