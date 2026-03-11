import React, { memo } from 'react';
import { Spin } from 'antd';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

function convertQuarterToMonthRange(quarterStr) {
    // Parse the input string (e.g., "2023-Q3")
    const [year, quarter] = quarterStr.split('-');
    const quarterNum = parseInt(quarter.replace('Q', ''));

    // Define month mappings for each quarter
    const quarterMonths = {
        1: 'JAN-MAR',
        2: 'APR-JUN',
        3: 'JUL-SEP',
        4: 'OCT-DEC',
    };

    // Validate quarter number
    if (quarterNum < 1 || quarterNum > 4) {
        return quarterStr;
        //   throw new Error('Invalid quarter. Must be Q1, Q2, Q3, or Q4');
    }

    // Return formatted string
    return `${quarterMonths[quarterNum]} ${year}`;
}

// Helper to format X axis label based on timeRange
function formatXAxisLabel(period, timeRange, chartData) {
    if (!period) return '';
    const { startDate, endDate } = chartData.find((data) => data.name === period);
    const date = new Date(period);

    switch (timeRange) {
        case '1month':
            // Show as 'Jun 01'
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: '2-digit',
            });
        case '6months':
            // Show as 'Week of Jun 01' or just the period string if already biweekly
            const start = new Date(startDate);
            const end = new Date(endDate);
            return `${start.getDate()}  ${start.toLocaleString('default', { month: 'short' })}`;
        case '1year':
            // Show as 'Jun'
            return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        case '2years':
            // Show as 'YYYY Q1', 'YYYY Q2', etc. or just the period string if already 3month
            return convertQuarterToMonthRange(period);
        default:
            return period;
    }
}

const RevenueChart = ({ data, isLoading, timeRange }) => {
    const chartData = data?.data?.periodicData
        ? data?.data?.periodicData?.map((item) => ({
              name: item.period,
              value: item.revenue,
              startDate: item.startDate,
              endDate: item.endDate,
          }))
        : [];
    // console.log(chartData);

    // Extract totals for revenue and growth
    const totalRevenue = data?.data?.totals?.revenue ?? 0;
    const growthPercentage = data?.data?.totals?.growth?.percentage ?? 0;

    const CustomTooltip = ({ payload, label }) => {
        if (!payload || payload.length === 0) return null;

        const data = payload[0]?.payload;
        return (
            <div className="bg-primaryDark text-white rounded-md p-2">
                <p className="text-sm font-medium">
                    {localStorage.getItem('selectedCurrency') === 'usd' ? 'USD' : 'INR'}{' '}
                    {data.value}
                </p>
                <p className="text-xs font-medium text-lightGray">{label}</p>
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="h-full w-full flex items-center justify-center">
                <Spin />
            </div>
        );
    }
    // Helper to generate dynamic Y-axis ticks
    const getDynamicYTicks = (data, tickCount = 5) => {
        if (!data || data.length === 0) {
            return [0, 100, 200, 300]; // Default ticks
        }

        const maxRevenue = Math.max(...data.map((item) => item.value), 0);

        if (maxRevenue === 0) {
            return [0, 100, 200, 300];
        }

        // Calculate a 'nice' tick interval.
        const unroundedTickSize = maxRevenue / (tickCount - 1);
        const x = Math.ceil(Math.log10(unroundedTickSize) - 1);
        const pow10x = Math.pow(10, x);
        const roundedTickRange = Math.ceil(unroundedTickSize / pow10x) * pow10x;

        const ticks = [];
        let currentTick = 0;
        while (currentTick <= maxRevenue + roundedTickRange) {
            ticks.push(currentTick);
            currentTick += roundedTickRange;
            if (ticks.length > tickCount + 1) break; // Avoid infinite loops
        }

        return ticks.length > 1 ? ticks : [0, roundedTickRange];
    };

    const yAxisTicks = getDynamicYTicks(chartData);

    return (
        <div className="h-full w-full">
            {/* Header with total revenue and growth */}
            {/* <div className="flex items-start gap-2 mb-4">
        <h2 className="font-semibold text-[28px]">
          ${totalRevenue.toLocaleString()}
        </h2>
        <h6 className="bg-lime py-[3px] px-[6px] text-xs font-medium rounded-4xl">
          {growthPercentage > 0 ? "+" : ""}
          {growthPercentage}%
        </h6>
      </div> */}
            {/* <ResponsiveContainer width="100%" height={400}>
                    <AreaChart
                        width={500}
                        height={400}
                        data={data}
                        margin={{
                            top: 10,
                            right: 30,
                            left: 0,
                            bottom: 0,
                        }}
                    >
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="uv" stroke="#8884d8" fill="#E0FF82" />
                    </AreaChart>
                </ResponsiveContainer> */}

            <ResponsiveContainer
                width="100%"
                height={400}
            >
                <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
                >
                    <defs>
                        <linearGradient
                            id="colorGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="5%"
                                stopColor="#9b87f5"
                                stopOpacity={0.2}
                            />
                            <stop
                                offset="95%"
                                stopColor="#9b87f5"
                                stopOpacity={0}
                            />
                        </linearGradient>
                    </defs>
                    <XAxis
                        dataKey="name"
                        className=""
                        tickFormatter={(name) => formatXAxisLabel(name, timeRange, chartData)}
                    />
                    <YAxis ticks={yAxisTicks} />
                    <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#9b87f5"
                        strokeWidth={2}
                        fill="url(#colorGradient)"
                        isAnimationActive={true}
                    />
                    <Tooltip content={<CustomTooltip />} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default memo(RevenueChart);
