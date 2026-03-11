import React, { memo } from 'react';
import { Typography } from '../../components/common';

const StatCard = ({ data }) => {
    return (
        <div
            className="p-6 rounded-2xl flex flex-col gap-3"
            style={{ backgroundColor: data.bg }}
        >
            <div className="w-full flex justify-between">
                <Typography
                    variant="h6"
                    type="b2"
                    className="!text-black-500 text-sm !font-semibold"
                >
                    {data.title}
                </Typography>
                <img
                    src={data.icon}
                    alt={data.title}
                />
            </div>

            <div className="flex items-start gap-2">
                <Typography
                    variant="h2"
                    type="b1"
                    className="!text-black-500 !font-semibold text-[28px]"
                >
                    {data.value}
                </Typography>

                <Typography
                    variant="h6"
                    type="l4"
                    className="bg-primaryDark text-white py-[3px] px-[6px] rounded-sm text-xs !font-medium"
                >
                    + {data.change}%
                </Typography>
            </div>
        </div>
    );
};

export default memo(StatCard);
