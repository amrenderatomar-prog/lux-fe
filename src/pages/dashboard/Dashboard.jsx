import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import StatCard from '../../components/dashboard/StatCard';
const parcelIcon = lazy(() => import('../../../src/assets/icons/dark_parcel_icon.svg'));
const usersIcon = lazy(() => import('../../../src/assets/icons/dark_users_icon.svg'));
const outgoingIcon = lazy(() => import('../../../src/assets/icons/outgoing_icon.svg'));
const incomingIcon = lazy(() => import('../../../src/assets/icons/incoming_icon.svg'));
import filtersIcon from '../../../src/assets/icons/filters_icon.svg';
const MembershipChart = lazy(() => import('../../components/dashboard/MembershipChart'));
const RevenueChart = lazy(() => import('../../components/dashboard/RevenueChart'));
import { useGetParcelDashboardQuery, useGetRevenueQuery } from './dashboardApi/DashboardApi';
import CommonHeader from '../../components/layout/CommonHeader';
import { CURRENCY } from '../../constants/constants';
import { Typography } from '../../components/common';
import { successNotification, errorNotification } from '../../components/Modals/notifications';

const timeRangeRevenueOptions = {
    1: '1month', // 1 month (Last 30 Days)
    2: '6months', // 6 months
    3: '1year', // 1 year
    4: '2years', // 2 years
};

const timeRangeSummaryOptions = {
    1: '30d', // 1 month (Last 30 Days)
    2: '6m', // 6 months
    3: '1y', // 1 year
    4: '2y', // 2 years
};

const revenueTimePeriod = [
    { id: 1, label: 'Last 30 Days' },
    { id: 2, label: 'Last 6 Months' },
    { id: 3, label: 'Last 1 Year' },
    { id: 4, label: 'Last 2 Year' },
];

const summaryTimePeriods = [
    { id: 1, label: 'Last 30 Days' },
    { id: 2, label: 'Last 6 Months' },
    { id: 3, label: 'Last 1 Year' },
    { id: 4, label: 'Last 2 Year' },
];

const Dashboard = () => {
    const [selectedRevenue, setSelectedRevenue] = useState(1);
    const [selected, setSelected] = useState(1);

    const {
        data: ParcelDashboardData,
        isSuccess: isParcelDataQuerySuccess,
        isError: isParcelDataQueryError,
        error: parcelError,
    } = useGetParcelDashboardQuery(
        {
            timeRange: timeRangeSummaryOptions[selected],
        },
        // { refetchOnMountOrArgChange: true },
    );

    const {
        data: revenueData,
        isLoading: isRevenueLoading,
        isError: isRevenueDataQueryError,
        isSuccess: isRevenueDataQuerySuccess,
        error: revenueError,
    } = useGetRevenueQuery(
        {
            timeRange: timeRangeRevenueOptions[selectedRevenue],
        },
        // { refetchOnMountOrArgChange: true },
    );

    // if (isParcelDataQuerySuccess && ParcelDashboardData.length > 0) {
    //     successNotification(`Data fetched for ${summaryTimePeriods[selected - 1].label}`);
    // }

    useEffect(() => {
        if (isParcelDataQuerySuccess) {
            successNotification(`Data fetched for ${summaryTimePeriods[selected - 1].label}`);
        }

        if (isParcelDataQueryError) {
            const errorMsg =
                parcelError?.data?.message || 'Something went wrong while fetching data.';
            errorNotification('Error Fetching Data', errorMsg);
        }
    }, [isParcelDataQuerySuccess, isParcelDataQueryError, ParcelDashboardData]);

    useEffect(() => {
        if (isRevenueDataQuerySuccess) {
            successNotification(`Revenue fetched ${revenueTimePeriod[selectedRevenue - 1].label}`);
        }

        if (isRevenueDataQueryError) {
            const errorMsg =
                revenueError?.data?.message || 'Something went wrong while fetching data.';
            errorNotification('Error Fetching Revenue Data', errorMsg);
        }
    }, [isRevenueDataQuerySuccess, isRevenueDataQueryError, revenueData]);

    const handleSelectRevenue = useCallback((id) => {
        setSelectedRevenue(id);
    }, []);

    const handleSelect = useCallback((id) => {
        setSelected(id);
    }, []);

    const totalRevenue = revenueData?.data?.totals?.revenue ?? 0;
    const growthPercentage = revenueData?.data?.totals?.growth?.percentage ?? 0;

    const currency = useMemo(() => {
        return localStorage.getItem('selectedCurrency') === 'usd' ? 'USD' : 'INR';
    }, []);

    return (
        <div className="w-full px-6 pt-4 h-[calc(100vh)] max-sm:h-fit overflow-y-auto bg-white min-md:pt-20">
            {/* header */}
            {/* <CommonHeader /> */}
            {/* summary heading*/}

            <div className=" items-start md:flex mditems-center justify-between gap-4 mt-6 mb-4">
                <Typography
                    variant="h5"
                    type="b2"
                    className="!text-black-500 font-semibold"
                >
                    Summary
                </Typography>
                <div className="bg-gray-100 rounded-lg p-1 flex gap-1">
                    {summaryTimePeriods.map((option) => (
                        <Typography
                            key={option.id}
                            variant="h5"
                            type="b4"
                            className={`border-[1px] border-stroke text-xs cursor-pointer rounded-sm  h-[32px] p-2 
                            ${
                                selected === option.id
                                    ? '!font-semibold !text-black-500 bg-white'
                                    : '!text-gray-800'
                            }`}
                            onClick={() => handleSelect(option.id)}
                        >
                            {option.label}
                        </Typography>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-[2.1fr_1.3fr] gap-4 mb-4 ">
                {/* Summary Section */}
                <div className="grid grid-cols-2 gap-4">
                    {ParcelDashboardData?.data && (
                        <>
                            <StatCard
                                data={{
                                    title: 'Total Parcels',
                                    icon: parcelIcon,
                                    value: ParcelDashboardData.data.totalParcels.count,
                                    change: ParcelDashboardData.data.totalParcels.growthPercentage,
                                    bg: '#A8E6CF',
                                }}
                            />
                            <StatCard
                                data={{
                                    title: 'Total Customers',
                                    icon: usersIcon,
                                    value: ParcelDashboardData.data.totalCustomers.numberOfUsers,
                                    change: ParcelDashboardData.data.totalCustomers
                                        .growthPercentage,
                                    bg: '#FBE7A1',
                                }}
                            />
                            <StatCard
                                data={{
                                    title: 'Total Outgoing Parcels',
                                    icon: outgoingIcon,
                                    value: ParcelDashboardData.data.outgoingParcels.count,
                                    change: ParcelDashboardData.data.outgoingParcels
                                        .growthPercentage,
                                    bg: '#B2DFDB',
                                }}
                            />
                            <StatCard
                                data={{
                                    title: 'Total Incoming Parcels',
                                    icon: incomingIcon,
                                    value: ParcelDashboardData.data.incomingParcels.count,
                                    change: ParcelDashboardData.data.incomingParcels
                                        .growthPercentage,
                                    bg: '#FFD3B6',
                                }}
                            />
                        </>
                    )}
                </div>

                {/* Memberships */}
                <div className="border-[1px] border-stroke rounded-2xl pt-6 px-6 mb-6 h-full">
                    <Typography
                        variant="h4"
                        type="b2"
                        className="!font-semibold !text-black-500 text-sm"
                    >
                        Memberships
                    </Typography>
                    <Suspense fallback={<div>Loading chart...</div>}>
                        <MembershipChart
                            freeUsers={ParcelDashboardData?.data?.freeUsers?.percentage}
                            paidUsers={ParcelDashboardData?.data?.paidUsers?.percentage}
                        />
                    </Suspense>
                </div>
            </div>

            {/* revenue graph */}
            <div className="border-[1px] border-stroke rounded-2xl p-6 mb-6">
                {/* header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <Typography
                            variant="h4"
                            type="b2"
                            className="!text-black-500 text-sm !font-semibold"
                        >
                            Revenue Generated
                        </Typography>
                        <div className="flex items-start gap-2 mt-2">
                            <Typography
                                variant="h2"
                                type="b1"
                                className="!font-semibold !text-black-500 text-[28px]"
                            >
                                {currency}
                                {totalRevenue}
                            </Typography>
                            <Typography
                                variant="h6"
                                type="l4"
                                className="bg-lime-50 py-[3px] px-[6px] text-xs !font-medium rounded-4xl !text-black-500"
                            >
                                {typeof growthPercentage === 'string'
                                    ? '0 %'
                                    : growthPercentage + '%'}
                            </Typography>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="bg-bg rounded-lg p-1 flex gap-1 justify-between">
                            {revenueTimePeriod.map((option) => (
                                <Typography
                                    key={option.id}
                                    variant="h5"
                                    type="b4"
                                    className={`border-[1px] border-stroke text-xs cursor-pointer rounded-sm p-2 
        ${
            selectedRevenue === option.id
                ? 'font-semibold text-primaryDark bg-white'
                : 'text-lightGray'
        }`}
                                    onClick={() => handleSelectRevenue(option.id)}
                                >
                                    {option.label}
                                </Typography>
                            ))}
                        </div>
                        {/* <div className="rounded-lg p-3 flex gap-1 justify-between border-[1px] border-stroke">
                            <Typography
                                variant='h5'
                                type='b4'
                                className="!text-gray-800 text-xs">
                                Filters
                            </Typography>
                            <img src={filtersIcon} alt="filters icon" />
                        </div> */}
                    </div>
                </div>
                {revenueData && (
                    <Suspense fallback={<div className="h-[300px]">Loading chart...</div>}>
                        <RevenueChart
                            data={revenueData}
                            isLoading={isRevenueLoading}
                            timeRange={timeRangeRevenueOptions[selectedRevenue]}
                        />
                    </Suspense>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
