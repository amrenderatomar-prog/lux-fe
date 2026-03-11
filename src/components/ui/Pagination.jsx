import { Pagination, Select } from 'antd';
import React from 'react';
import { PAGE_SIZE } from '../../constants/constants';
import { Typography } from '../common';

const CommonPagination = ({
    currentPage = 1,
    setCurrentPage = () => {},
    pageSize = PAGE_SIZE,
    totalItems = 0,
    setPageSize = () => {},
}) => {
    const customPagination = {
        simple: false,
        current: currentPage,
        pageSize: pageSize,
        total: totalItems,
        onChange: (page) => setCurrentPage(page),
        showSizeChanger: false,
        itemRender: (page, type, originalElement) => {
            if (type === 'page') {
                return (
                    <div
                        className={`text-xs flex items-center justify-center rounded-sm h-full ${
                            page === currentPage
                                ? 'bg-white text-primaryDark'
                                : 'bg-bg text-lightGray'
                        } cursor-pointer`}
                    >
                        {page}
                    </div>
                );
            }
            return originalElement;
        },
    };

    return (
        <div className="mt-10 max-sm:mt-2 max-sm:pb-[20px] flex justify-between items-center">
            <Typography variant='span' type='b4' className=" !text-gray-800 !font-normalw">
                Showing {(currentPage - 1) * pageSize + 1} -{' '}
                {Math.min(currentPage * pageSize, totalItems)} of {totalItems}
            </Typography>
            <Pagination {...customPagination} />

            {/* <Pagination desfaultCurrent={6} total={500} /> */}

            <div className="flex items-center">
                {/* <div className="pr-4 text-lightGray text-xs">Rows Per Page</div> */}
                {/* <Select onChange={(value) => {
                    setPageSize(value);
                    setCurrentPage(1);
                }} value={pageSize} >
                    <Option value={10}>10</Option>
                    <Option value={20}>20</Option>
                    <Option value={50}>50</Option>
                    <Option value={100}>100</Option>
                </Select> */}
            </div>
        </div>
    );
};

export default CommonPagination;
