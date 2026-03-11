import React, { useState } from 'react';
import { Typography } from '../../components/common';
import { Table } from 'antd';
import { useGetCombineParcelListQuery } from './feature/parcelApi';
const DeliveredTable = (props) => {
    const {
        columns,
        dataSource,
        selectedParcelsStatus,
        status,
        currentPage,
        pageSize,
        debouncedSearch,
        filters,
        setSelectedParcelsStatus,
        consolidatedColumns,
        onRow,
        onConsolidatedRow,
    } = props;

    const DeliveredStatus = [
        {
            id: 1,
            primaryId: 7,
            key: 'standalone',
            status: 'Delivered',
            title: 'Standalone Delivered Parcels',
        },
        {
            id: 2,
            key: 'combined',
            status: 'Delivered',
            title: 'Combined Delivered Parcels',
        },
    ];

    const [selectedParcels, setSelectedParcels] = useState(0);

    const {
        data: consolidatedData,
        isLoading: loadingConsolidatedTable,
        refetch: refetchCombineParcel,
    } = useGetCombineParcelListQuery({
        page: currentPage,
        limit: pageSize,
        search: debouncedSearch,
        consolidationStatus: 'consolidate',
        status: DeliveredStatus[selectedParcels]?.status,
    });

    return (
        <React.Fragment>
            <div className="bg-bg rounded-lg p-1 flex overflow-x-auto mb-4">
                {DeliveredStatus?.map((option, index) => (
                    <div
                        key={index}
                        onClick={() => {
                            setSelectedParcels(index);
                            if (option.key === 'standalone') {
                                setSelectedParcelsStatus(option.primaryId - 1);
                            } else {
                                refetchCombineParcel();
                            }
                        }}
                        className={`flex gap-1 items-center text-xs cursor-pointer rounded-sm p-2 ${
                            selectedParcels === index
                                ? 'font-semibold text-primaryDark bg-white border-[1px] border-stroke'
                                : 'text-lightGray'
                        }`}
                    >
                        <Typography
                            type="b3"
                            variant="span"
                            className={`text-nowrap ${
                                selectedParcels === index
                                    ? '!text-black-500 !font-normal'
                                    : '!text-gray-800 !font-normal'
                            }`}
                            key={option.id}
                        >
                            {option.title}
                        </Typography>
                    </div>
                ))}
            </div>
            {selectedParcels === 0 ? (
                <Table
                    className="custom-table border border-gray-50 rounded-lg cursor-pointer [&_.ant-table-tbody_tr:hover_td]:font-bold [&_.ant-table-tbody_tr:hover_td]:text-black"
                    columns={columns}
                    dataSource={dataSource}
                    scroll={{ x: 'max-content' }}
                    //       loading={isLoading}
                    pagination={false}
                    //       scroll={{ x: 'max-content' }}
                    onRow={onRow}
                />
            ) : (
                <Table
                    className="custom-table border border-gray-50 rounded-lg cursor-pointer [&_.ant-table-tbody_tr:hover_td]:font-bold [&_.ant-table-tbody_tr:hover_td]:text-black"
                    columns={consolidatedColumns}
                    dataSource={consolidatedData?.data?.data}
                    scroll={{ x: 'max-content' }}
                    pagination={false}
                    onRow={onConsolidatedRow}
                />
            )}
        </React.Fragment>
    );
};

export default DeliveredTable;
