import { PlusOutlined } from '@ant-design/icons';
import React, { useState } from 'react';
import ItemImg from '../../assets/icons/ItemImg.svg';
import { useGetMyParcelCountQuery, useGetMyParcelsQuery } from '../MyParcels/feature/myParcelsApi';
import SelectShippingPopup from '../../components/Modals/SelectShippingPopup';
import AddIncomingParcels from '../../components/Modals/AddIncomingParcels';
import { useNavigate } from 'react-router-dom';
import ShipParcelPopup from '../../components/Modals/ShipParcelPopup';
import { Button, Typography } from '../../components/common';
import { DashboardIncomingParcelCard } from '../../components/dashboard/IncomingParcelCard';
import useGetParcelList from '../../hooks/useGetParcelList';

const mobileParcelTabs = [
    {
        id: 1,
        label: 'Incoming',
        value: 'Incoming',
    },
    {
        id: 2,
        label: 'Ready-to-Ship',
        value: 'At Warehouse',
    },
    {
        id: 3,
        label: 'Dispatched',
        value: 'Out for Delivery',
    },
];

const CustomerDashboardMyParcelSection = ({ isKyc, isDashboard = false }) => {
    const { data: getMyParcelCount, refetch: refetchMyParcelCount } = useGetMyParcelCountQuery({
        search: '',
        status: '',
    });

    const [parcelData, setParcelData] = useState(null);

    const parcelStatusCount = getMyParcelCount?.data || null;

    const navigate = useNavigate();
    const { data: incomingParcelsList } = useGetMyParcelsQuery({
        status: 'Incoming',
        page: 1,
        limit: 10,
    });

    const { data: warehouseParcelsList } = useGetMyParcelsQuery({
        status: 'At Warehouse',
        page: 1,
        limit: 10,
    });

    const { parcelsList: formattedWarehouseParcelsList } = useGetParcelList(warehouseParcelsList);

    const readyToShipParcelsList =
        formattedWarehouseParcelsList?.filter((p) => p.status !== 'pending consolidation') || [];
    console.log(formattedWarehouseParcelsList, 'formattedWarehouseParcelsList');

    const { data: shippedParcelsList } = useGetMyParcelsQuery({
        status: 'Out for Delivery',
        page: 1,
        limit: 10,
    });

    const { parcelsList: formattedShippedParcelsList } = useGetParcelList(shippedParcelsList);

    const parcelStatusTypeMap = {
        1: incomingParcelsList,
    };

    function getParcels(type) {
        if (type > 3 || type < 0) return [];
        const data = parcelStatusTypeMap[type]?.data;
        let arr = [...(data?.standaloneParcels || []), ...(data?.combinedParcels || [])];
        return arr;
    }
    const [isShipParcelPopup, setIsShipParcelPopup] = useState(false);
    const [isSelectShippingPopup, setIsSelectShippingPopup] = useState(false);
    const [selectedParcelId, setSelectedParcelId] = useState(null);
    const [isAddParcelPopup, setIsAddParcelPopup] = useState(false);
    const [combineParcels, setCombineParcels] = useState(false);
    const [selectedTab, setSelectedTab] = useState('Incoming');

    const [selectedStatus, setSelectedStatus] = useState(1);
    const handleSelectStatus = (id) => {
        setSelectedStatus(id);
    };
    const parcelStatus = [
        { id: 1, label: 'Incoming Parcels to warehouse' },
        { id: 2, label: 'Ready-to-Ship' },
        { id: 3, label: 'Out for Delivery' },
    ];

    // ship it now
    const handleCancelShipParcel = () => {
        setIsShipParcelPopup(false);
    };

    const handleOkShipParcel = () => {
        setIsShipParcelPopup(false);
        setIsSelectShippingPopup(true);
    };

    const handleCancelSelectShipping = () => {
        setIsSelectShippingPopup(false);
    };

    const handleCancelAddParcel = () => {
        setIsAddParcelPopup(false);
    };

    return (
        <div className="bg-white rounded-lg p-6 max-sm:p-2">
            <Typography
                variant="h3"
                type="b2"
                className=" !text-black-500 mb-4"
            >
                My Parcels
            </Typography>
            {!isDashboard && (
                <div className="bg-bg rounded-lg p-1 flex gap-1 justify-between overflow-x-auto my-4 w-auto">
                    {parcelStatus.map((option) => (
                        <h5
                            key={option.id}
                            className={`border-[1px] border-stroke text-xs cursor-pointer rounded-sm p-2 text-nowrap ${
                                selectedStatus === option.id
                                    ? 'font-semibold text-primaryDark bg-white'
                                    : 'text-lightGray'
                            }`}
                            onClick={() => handleSelectStatus(option.id)}
                        >
                            {option.label}
                        </h5>
                    ))}
                </div>
            )}
            {isKyc &&
            (incomingParcelsList?.data?.data?.length !== 0 ||
                warehouseParcelsList?.data?.data?.length !== 0 ||
                shippedParcelsList?.data?.data?.length !== 0) ? (
                <>
                    <div className="sm:grid grid-cols-3 gap-4 hidden ">
                        <div className="col-span-1 max-sm:col-span-3 border-[1px] border-stroke p-4 rounded-lg">
                            <div className="flex flex-col gap-1 text-xs mb-4">
                                <Typography
                                    type="b4"
                                    variant="h5"
                                    className="!text-black-500"
                                >
                                    Incoming Parcels to warehouse
                                </Typography>
                                <Typography
                                    variant="p"
                                    type="b4"
                                    className="!text-gray-800 !font-normal"
                                >
                                    You have {parcelStatusCount?.Incoming || 0} parcels in transit
                                    to the warehouse
                                </Typography>
                            </div>
                            <div className="flex flex-col gap-4  justify-between ">
                                {getParcels(1)
                                    .slice(0, 2)
                                    ?.map((item) => {
                                        return (
                                            // <div className="bg-bg rounded-lg p-4">
                                            //     {/* <div className='flex flex-col gap-1 border-b-[1px] border-strokeDarker pb-4'>
                                            //                 <h5 className='text-lightGray text-xs'>Tracking Number:</h5>
                                            //                 <h5 className='text-sm truncate'>{item?.trackingNumber}</h5>
                                            //             </div> */}
                                            //     <h3 className="text-lightGray font-semibold my-4 truncate">
                                            //         {item?.storeName}
                                            //     </h3>
                                            //     <div className="flex gap-2">
                                            //         {/* <img src={ItemImg} alt='item icon' /> */}
                                            //         <div className="flex flex-col gap-1">
                                            //             {item?.customs?.slice(0, 2).map((item, index) => (
                                            //                 <span
                                            //                     key={index}
                                            //                     className="text-sm font-semibold"
                                            //                 >
                                            //                     {item.itemName}
                                            //                 </span>
                                            //             ))}
                                            //             {item?.customs.length > 2 && (
                                            //                 <button
                                            //                     className="text-black text-xs mt-1 w-fit cursor-pointer"
                                            //                     onClick={(e) => {
                                            //                         e.stopPropagation();
                                            //                         navigate('/user/my-parcels');
                                            //                     }}
                                            //                 >
                                            //                     {`+${item?.customs.length - 2} more`}
                                            //                 </button>
                                            //             )}
                                            //         </div>
                                            //     </div>
                                            // </div>
                                            <DashboardIncomingParcelCard parcelData={item} />
                                        );
                                    })}
                                {getParcels(1).length > 2 && (
                                    <Button
                                        type="secondary"
                                        className="text-sm !text-black-500 rounded-lg font-semibold mt-2 !bg-bg h-[3rem] cursor-pointer"
                                        onClick={() => navigate('/user/my-parcels')}
                                    >
                                        +{parcelStatusCount?.Incoming - 2 || 0} more parcels
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="col-span-1 max-sm:col-span-3 border-[1px] border-stroke p-4 rounded-lg">
                            <div className="flex flex-col gap-1 text-xs mb-4">
                                <Typography
                                    variant="h5"
                                    type="b4"
                                    className="!text-black-500"
                                >
                                    Ready-to-Ship
                                </Typography>
                                {parcelStatusCount && (
                                    <Typography
                                        variant="p"
                                        type="b4"
                                        className="!text-gray-800 !font-normal"
                                    >
                                        You have {parcelStatusCount['At Warehouse'] || 0} parcel
                                        that is ready to ship
                                    </Typography>
                                )}
                            </div>

                            <div className="flex flex-col gap-4 max-h-[40rem]  overflow-y-auto no-scrollbar">
                                {readyToShipParcelsList.slice(0, 2)?.map((item) => {
                                    console.log('Item Consolidate', item);
                                    return (
                                        <DashboardIncomingParcelCard
                                            parcelData={item}
                                            atWareHouse={true}
                                            onShipitNowClick={() => {
                                                if (item.status === 'consolidate') {
                                                    setSelectedParcelId(item.id);
                                                    setIsSelectShippingPopup(true);
                                                    setParcelData(item);
                                                } else {
                                                    setSelectedParcelId(item.id);
                                                    setIsShipParcelPopup(true);
                                                    setParcelData(item);
                                                }
                                            }}
                                        />
                                    );
                                })}

                                {readyToShipParcelsList?.length > 2 && parcelStatusCount && (
                                    <Button
                                        type="secondary"
                                        className="text-sm !text-black-500 rounded-lg font-semibold mt-2 !bg-bg h-[3rem] cursor-pointer"
                                        onClick={() =>
                                            navigate('/user/my-parcels', {
                                                state: {
                                                    status: 'At Warehouse',
                                                },
                                            })
                                        }
                                    >
                                        +{parcelStatusCount['At Warehouse'] - 2 || 0} more parcels
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="col-span-1 max-sm:col-span-3 border-[1px] border-stroke p-4 rounded-lg h-max ">
                            <div className="flex flex-col gap-1 text-xs mb-4">
                                <Typography
                                    variant="h5"
                                    type="b4"
                                    className="!text-black-500"
                                >
                                    Dispatched
                                </Typography>
                                <Typography
                                    variant="p"
                                    type="b4"
                                    className="!text-gray-800 !font-normal"
                                >
                                    We’ve dispatched {parcelStatusCount?.Dispatched ?? 0} parcels
                                </Typography>
                            </div>
                            <div className="flex flex-col gap-4 max-h-[40rem] overflow-y-auto no-scrollbar">
                                {formattedShippedParcelsList.slice(0, 2)?.map((item) => {
                                    return (
                                        <DashboardIncomingParcelCard
                                            parcelData={item}
                                            isDispatched={true}
                                        />
                                    );
                                })}
                                {formattedShippedParcelsList.length > 2 && (
                                    <Button
                                        type="secondary"
                                        className="text-sm !text-black-500 rounded-lg font-semibold mt-2 !bg-bg h-[3rem] cursor-pointer"
                                        onClick={() =>
                                            navigate('/user/my-parcels', {
                                                state: {
                                                    status: 'Out for Delivery',
                                                },
                                            })
                                        }
                                    >
                                        + {parcelStatusCount?.Dispatched - 2 || 0} more parcels
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Mobile Layout */}
                    <div className="sm:hidden flex flex-col gap-4">
                        {/* Tabs */}
                        <div className="flex items-center justify-between w-full">
                            <div className="bg-gray-50 rounded-lg p-1 flex gap-1 justify-start w-full overflow-x-auto no-scrollbar">
                                {mobileParcelTabs?.map((option) => (
                                    <div
                                        key={option.id}
                                        className={`relative flex-1  max-w-[36%] sm:min-w-[25%] md:min-w-[20%] 
          flex items-center justify-center text-nowrap text-sm font-medium cursor-pointer rounded-md p-2 gap-1
          ${selectedTab === option.value ? 'text-primaryDark bg-white' : 'text-gray-600'}`}
                                        onClick={() => setSelectedTab(option.value)}
                                    >
                                        <Typography
                                            type="b3"
                                            className={`!font-medium max-sm:text-xs ${
                                                selectedTab === option.value
                                                    ? '!text-black-500'
                                                    : '!text-gray-800'
                                            }`}
                                        >
                                            {option.label}
                                        </Typography>

                                        <span className="min-w-[22px] min-h-[22px] max-sm:min-w-[16px] max-sm:min-h-[16px] rounded-full bg-gray-200 flex items-center justify-center pt-[2px]">
                                            <Typography
                                                type="l4"
                                                className="!font-medium max-sm:text-xs"
                                            >
                                                {getMyParcelCount?.data[
                                                    option.value === 'Out for Delivery'
                                                        ? 'Dispatched'
                                                        : option.value
                                                ] || 0}
                                            </Typography>
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="border-[1px] border-stroke p-4 rounded-lg">
                            {selectedTab === 'Incoming' && (
                                <div className="flex flex-col gap-4  justify-between ">
                                    <div className="flex flex-col gap-1 text-xs mb-4">
                                        <Typography
                                            type="b4"
                                            variant="h5"
                                            className="!text-black-500"
                                        >
                                            Incoming Parcels to warehouse
                                        </Typography>
                                        <Typography
                                            variant="p"
                                            type="b4"
                                            className="!text-gray-800 !font-normal"
                                        >
                                            You have {parcelStatusCount?.Incoming || 0} parcels in
                                            transit to the warehouse
                                        </Typography>
                                    </div>

                                    {getParcels(1)
                                        .slice(0, 2)
                                        ?.map((item) => {
                                            return (
                                                <DashboardIncomingParcelCard parcelData={item} />
                                            );
                                        })}
                                    {getParcels(1).length > 2 && (
                                        <Button
                                            type="secondary"
                                            className="text-sm !text-black-500 rounded-lg font-semibold mt-2 !bg-bg h-[3rem] cursor-pointer"
                                            onClick={() => navigate('/user/my-parcels')}
                                        >
                                            +{parcelStatusCount?.Incoming - 2 || 0} more parcels
                                        </Button>
                                    )}
                                </div>
                            )}

                            {selectedTab === 'At Warehouse' && (
                                <div className="flex flex-col gap-4 max-h-[40rem]  overflow-y-auto no-scrollbar">
                                    <div className="flex flex-col gap-1 text-xs mb-4">
                                        <Typography
                                            variant="h5"
                                            type="b4"
                                            className="!text-black-500"
                                        >
                                            Ready-to-Ship
                                        </Typography>
                                        {parcelStatusCount && (
                                            <Typography
                                                variant="p"
                                                type="b4"
                                                className="!text-gray-800 !font-normal"
                                            >
                                                You have {parcelStatusCount['At Warehouse'] || 0}{' '}
                                                parcel that is ready to ship
                                            </Typography>
                                        )}
                                    </div>

                                    {readyToShipParcelsList.slice(0, 2)?.map((item) => {
                                        console.log('Item Consolidate', item);
                                        return (
                                            <DashboardIncomingParcelCard
                                                parcelData={item}
                                                atWareHouse={true}
                                                onShipitNowClick={() => {
                                                    if (item.status === 'consolidate') {
                                                        setSelectedParcelId(item.id);
                                                        setIsSelectShippingPopup(true);
                                                        setParcelData(item);
                                                    } else {
                                                        setSelectedParcelId(item.id);
                                                        setIsShipParcelPopup(true);
                                                        setParcelData(item);
                                                    }
                                                }}
                                            />
                                        );
                                    })}

                                    {readyToShipParcelsList?.length > 2 && parcelStatusCount && (
                                        <Button
                                            type="secondary"
                                            className="text-sm !text-black-500 rounded-lg font-semibold mt-2 !bg-bg h-[3rem] cursor-pointer"
                                            onClick={() =>
                                                navigate('/user/my-parcels', {
                                                    state: {
                                                        status: 'At Warehouse',
                                                    },
                                                })
                                            }
                                        >
                                            +{parcelStatusCount['At Warehouse'] - 2 || 0} more
                                            parcels
                                        </Button>
                                    )}
                                </div>
                            )}

                            {selectedTab === 'Out for Delivery' && (
                                <div className="flex flex-col gap-4 max-h-[40rem] overflow-y-auto no-scrollbar">
                                    <div className="flex flex-col gap-1 text-xs mb-4">
                                        <Typography
                                            variant="h5"
                                            type="b4"
                                            className="!text-black-500"
                                        >
                                            Dispatched
                                        </Typography>
                                        <Typography
                                            variant="p"
                                            type="b4"
                                            className="!text-gray-800 !font-normal"
                                        >
                                            We’ve dispatched {parcelStatusCount?.Dispatched ?? 0}{' '}
                                            parcels
                                        </Typography>
                                    </div>

                                    {formattedShippedParcelsList.slice(0, 2)?.map((item) => {
                                        return (
                                            <DashboardIncomingParcelCard
                                                parcelData={item}
                                                isDispatched={true}
                                            />
                                        );
                                    })}
                                    {formattedShippedParcelsList.length > 2 && (
                                        <Button
                                            type="secondary"
                                            className="text-sm !text-black-500 rounded-lg font-semibold mt-2 !bg-bg h-[3rem] cursor-pointer"
                                            onClick={() =>
                                                navigate('/user/my-parcels', {
                                                    state: {
                                                        status: 'Out for Delivery',
                                                    },
                                                })
                                            }
                                        >
                                            + {parcelStatusCount?.Dispatched - 2 || 0} more parcels
                                        </Button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            ) : (
                <div className="w-full py-10 flex flex-col justify-center items-center">
                    <div className="flex flex-col gap-2 mb-5 text-center">
                        <h4 className="font-semibold">Add Your Parcel to Start Shipping</h4>
                        <p className="text-xs text-lightGray">
                            You have no parcels added yet! To get started, add your parcel details
                            and choose your shipping options.
                        </p>
                    </div>
                    <div
                        onClick={() => setIsAddParcelPopup(true)}
                        className="border-[1px] border-stroke cursor-pointer rounded-lg py-3 px-6 flex gap-2 font-medium text-sm"
                    >
                        <h4 className="">Add Parcel Now</h4>
                        <PlusOutlined />
                    </div>
                </div>
            )}
            <ShipParcelPopup
                handleCancel={handleCancelShipParcel}
                setCombineParcels={setCombineParcels}
                handleOk={handleOkShipParcel}
                isModalOpen={isShipParcelPopup}
                onCombine={() => {
                    setIsShipParcelPopup(false);
                    navigate('/user/my-parcels?isCombineParcelView=true');
                }}
                // onCombineParcels={() => {
                //     navigate('/user/my-parcels?isCombineParcelView=true');
                // }}
            />
            <SelectShippingPopup
                handleCancel={handleCancelSelectShipping}
                isModalOpen={isSelectShippingPopup}
                parcelId={selectedParcelId}
                orderType={parcelData?.status === 'consolidate' ? 'COMBINED' : 'PARCEL'}
                parcelData={parcelData}
            />
            <AddIncomingParcels
                handleCancel={handleCancelAddParcel}
                isModalOpen={isAddParcelPopup}
                parcelData={{}}
            />
        </div>
    );
};

export default CustomerDashboardMyParcelSection;
