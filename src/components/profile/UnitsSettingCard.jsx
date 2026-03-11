import React, { useState } from 'react';
import { Card, Select, Switch } from 'antd';
import { Typography } from '../common/Typography/Typography';

const { Option } = Select;

const UnitsSettingCard = () => {
    const [unit, setUnit] = useState(true); // true = kg/cms, false = lb/inch
    const [currency, setCurrency] = useState('usd');

    return (
        <Card
            title={<Typography variant='span' type='b2' className=' !text-black-500'>Units</Typography>}
            className="rounded-xl !shadow-none"
            headStyle={{ borderBottom: 'none' }}
            bordered={false}
        >
            <div className="space-y-6">
                {/* Weight Unit */}
                <div className="flex items-center justify-between">
                    <div className="text-gray-500">Unit</div>
                    <div className="flex items-center gap-2">
                        <Typography variant='span' type='b4' className={`${unit ? '!font-medium !text-black-500' : '!font-normal !text-gray-800'}`}>
                            Lbs/Inch
                        </Typography>
                        <Switch
                            checked={unit}
                            onChange={(checked) => setUnit(checked)}
                            size="small"
                        />
                        <Typography variant='span' type='b4' className={`${!unit ? '!font-medium !text-black-500' : '!font-normal !text-gray-800'}`}>
                            Kgs/Cms
                        </Typography>
                    </div>
                </div>

                {/* Currency Unit */}
                <div className="flex items-center justify-between">
                    <div className="text-gray-500">Currency Unit</div>
                    <Select
                        value={currency}
                        onChange={setCurrency}
                        className="min-w-[160px] custom-select "
                    >
                        <Option value="usd">Dollars (US)</Option>
                        <Option value="eur">Euros (EU)</Option>
                        <Option value="inr">Rupees (IN)</Option>
                    </Select>
                </div>
            </div>
        </Card>
    );
};

export default UnitsSettingCard;
