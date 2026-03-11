import React from 'react';

import { Checkbox, Input, Drawer, Radio, Flex, Spin, Modal } from 'antd';
import {
    SearchOutlined,
    AppstoreAddOutlined,
    ArrowLeftOutlined,
    PlusOutlined,
    CloseOutlined,
    CheckOutlined,
    LoadingOutlined,
} from '@ant-design/icons';
import { use, useCallback, useEffect, useState } from 'react';
import ParcelCard from '../../components/ui/ParcelCard';
import gridIcon from '../../assets/icons/grid_icon.svg';
import listIcon from '../../assets/icons/list_icon.svg';
import IncomingParcelsListView from '../parcelManagement/IncomingParcelsListView';
import ViewPackageDetail from '../parcelManagement/ViewPackageDetail';
import FilterIcon from '../../assets/icons/filters_icon.svg';
import AmazonIcon from '../../assets/icons/amazonIcon.svg';
import AddIncomingParcels from '../../components/Modals/AddIncomingParcels';
// import ukFlag from "../../assets/logo/ukFlag.svg";
import ukFlag from '../../assets/icons/united-kingdom-flag-icon.svg';
import indiaFlag from '../../assets/icons/india-flag-icon.svg';
import chinaFlag from '../../assets/icons/china-flag-icon.svg';
import americaFlag from '../../assets/icons/united-states-flag-icon.svg';
import CombineParcelsPopup from '../../components/Modals/CombineParcelsPopup';
import CopyIcon from '../../assets/icons/Copy.svg';
import AmazoneIcon from '../../assets/icons/amazonIcon.svg';
import ToteIcon from '../../assets/icons/Tote.svg';
import {
    useCombineParcelsPostMutation,
    useGetCombineParcelsQuery,
    useGetMyParcelsQuery,
    useGetMyParcelCountQuery,
} from './feature/myParcelsApi';
import { useGetWarehouseAddressesQuery } from '../usersPage/feature/userApi';
import debounce from 'lodash/debounce';
import { errorNotification, successNotification } from '../../components/Modals/notifications';
import CommonPagination from '../../components/ui/Pagination';
import CopyComponent from '../../components/ui/CopyComponent';
import classNames from 'classnames';
import CheckApply from '../../assets/icons/check-apply.svg';
import ConsolidatingParcelCard from '../../components/ui/ConsolidatingParcelCard';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Typography } from '../../components/common';
import ParcelIcon from '../../assets/icons/parcel_icon.svg';
import { ParcelBox } from '../../assets/icons/parcel-box/parcel-box';
import { Button } from '../../components/common';
import magnifyingGlass from '../../assets/icons/explore-stores/magnifyingGlass.svg';
import PackageViewWrapper from '../../Wrapper/PackageViewWrapper';

const MyParcels = () => {
    const navigate = useNavigate();
    const parcelStatus = [
        { id: 1, label: 'Incoming', value: 'Incoming' },
        { id: 2, label: 'At Warehouse', value: 'At Warehouse' },
        { id: 3, label: 'Dispatched', value: 'Out for Delivery' },
        { id: 4, label: 'Delivered', value: 'Delivered' },
    ];
    const [searchParams] = useSearchParams();
    const isCombineParcelView = Boolean(searchParams.get('isCombineParcelView'));
    const { data: warehouseData } = useGetWarehouseAddressesQuery();
    const location = useLocation();
    const statusFromNavigation = location.state?.status;
    const [selectedTab, setSelectedTab] = useState(statusFromNavigation || parcelStatus[0].value);
    const [isViewPackage, setIsViewPackage] = useState(false);
    const [isListView, setIsListView] = useState(false);
    const [isAddParcelPopup, setIsAddParcelPopup] = useState(false);
    const [combineParcels, setCombineParcels] = useState(
        isCombineParcelView ? isCombineParcelView : false,
    );
    const [isCombineParcelsPopup, setIsCombineParcelsPopup] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedParcel, setSelectedParcel] = useState({});
    const [parcelToEdit, setParcelToEdit] = useState({});
    // <--------------------------- combine parcel ------------------------>
    const [selectedWarehouse, setSelectedWarehouse] = useState(0);
    const [selectedParcelIds, setSelectedParcelIds] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const warehouseId = warehouseData?.data?.[selectedWarehouse]?.id;
    const [consolidating, setConsolidating] = useState(false);
    const [displayedParcels, setDisplayedParcels] = useState(null);
    const [standaloneParcelsList, setStandaloneParcelsList] = useState([]);
    const [combinedParcelsList, setCombinedParcelsList] = useState([]);
    const [copiedId, setCopiedId] = useState(null);
    const { userDetails } = useSelector((state) => state.user);
    const [showAllItems, setShowAllItems] = useState(false);
    const [selectedParcelDetails, setSelectedParcelDetails] = useState([]);

    const [disableEditItem, setDisableEditItem] = useState(false);
    const [filters, setFilters] = useState({
        sortBy: 'createdAt', // default sort field
        sortOrder: 'DESC', // default sort order
        status: [], // selected status filters
    });
    const [tempFilters, setTempFilters] = useState({
        sortBy: 'createdAt',
        sortOrder: 'DESC',
        status: [],
    });
    const {
        data: myParcelsList,
        error,
        isLoading,
        isFetching,
    } = useGetMyParcelsQuery({
        status: selectedTab,
        page: currentPage,
        limit: pageSize,
        search: debouncedSearch,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
    });

    const handleFilterApply = () => {
        setFilters({
            sortBy: tempFilters.sortBy,
            sortOrder: tempFilters.sortOrder,
            status: tempFilters.status,
        });
        setOpen(false);
    };

    const handleSortByChange = (e) => {
        const value = e.target.value;
        let sortBy, sortOrder;

        if (value === 'name') {
            sortBy = 'name'; // or whatever field name you use for name sorting
            sortOrder = 'ASC';
        } else if (value === 'date') {
            sortBy = 'createdAt';
            sortOrder = 'DESC'; // newest first
        }

        setTempFilters((prev) => ({
            ...prev,
            sortBy,
            sortOrder,
        }));
    };
    const handleStatusChange = (checkedValues) => {
        setTempFilters((prev) => ({
            ...prev,
            status: checkedValues,
        }));
    };
    const handleDrawerOpen = () => {
        setTempFilters({
            sortBy: filters.sortBy,
            sortOrder: filters.sortOrder,
            status: filters.status,
        });
        setOpen(true);
    };

    const { data: getMyParcelCount, refetch: refetchMyParcelCount } = useGetMyParcelCountQuery({
        search: debouncedSearch,
        status: selectedTab,
        page: currentPage,
        limit: pageSize,
    });

    //  warehouseData;
    const getCountryFlag = (country) => {
        switch (country?.toUpperCase()) {
            case 'UNITED KINGDOM':
                return ukFlag;
            case 'UNITED STATES':
                return americaFlag;
            case 'INDIA':
                return indiaFlag;
            case 'CHINA':
                return chinaFlag;
            default:
                return null;
        }
    };

    useEffect(() => {
        setCurrentPage(1);
        setPageSize(9);
    }, [selectedTab]);

    useEffect(() => {
        setSearchTerm('');
        setDebouncedSearch('');
    }, [combineParcels]);

    // Clear displayedParcels when tab or filters change
    useEffect(() => {
        setDisplayedParcels(null);
        setStandaloneParcelsList([]);
        setCombinedParcelsList([]);
    }, [selectedTab, currentPage, pageSize, debouncedSearch]);

    // Close view package details when tab changes
    useEffect(() => {
        setIsViewPackage(false);
        setSelectedParcel({});
        setConsolidating(false);
    }, [selectedTab]);

    // Set displayedParcels when new data arrives
    useEffect(() => {
        if (myParcelsList?.data) {
            refetchMyParcelCount();

            // Debug: Log backend membership response
            if (myParcelsList?.data?.userMembership) {
                console.log('[MEMBERSHIP DEBUG - FRONTEND] Parcels API Response:', {
                    userMembership: myParcelsList.data.userMembership,
                    source: 'Backend Parcels API'
                });
            }

            if (selectedTab === 'Incoming') {
                setStandaloneParcelsList(myParcelsList?.data?.standaloneParcels);
            } else {
                const pendingParcelsAtWarehouse = myParcelsList?.data?.combinedParcels?.filter(
                    (parcel) => parcel?.consolidationStatus === 'pending consolidation',
                );
                const pendingConsolidationParcels = pendingParcelsAtWarehouse
                    ?.map((parcel) => {
                        return parcel.parcels.map((individualParcel) => ({
                            ...individualParcel,
                            consolidationStatus: parcel.consolidationStatus,
                        }));
                    })
                    .flat();

                const standaloneParcelList = myParcelsList?.data?.standaloneParcels;

                const pendingAndStandAloneParcel = [
                    ...standaloneParcelList,
                    ...pendingConsolidationParcels,
                ];

                const consolidatedParcelsAtWarehouse = myParcelsList?.data?.combinedParcels?.filter(
                    (parcel) => parcel?.consolidationStatus === 'consolidate',
                );

                setStandaloneParcelsList(pendingAndStandAloneParcel);
                setCombinedParcelsList(consolidatedParcelsAtWarehouse);
            }
        }
    }, [myParcelsList]);

    const handleCancelAddParcel = () => {
        setDisableEditItem(false);
        setIsAddParcelPopup(false);
        setParcelToEdit({});
    };

    const handleCancelCombineParcels = () => {
        setIsCombineParcelsPopup(false);
    };

    // <---------------------------------Combine parcel --------------------------------------->
    // edit parcel
    const handleEditParcel = (parcelData) => {
        setParcelToEdit(parcelData);
        setIsAddParcelPopup(true);
    };

    const handleViewPackage = (parcelData) => {
        setIsViewPackage(true);
        setSelectedParcel(parcelData);
    };

    const {
        data: combineParcelData,
        refetch,
        isLoading: isCombineParcelFetching,
    } = useGetCombineParcelsQuery(
        {
            search: debouncedSearch,
            warehouseId,
        },
        {
            skip: !combineParcels || !warehouseId,
            refetchOnMountOrArgChange: true,
        },
    );

    console.log('isCombineParcelFetching', isCombineParcelFetching);
    // Debounced search handler

    const debouncedSearchHandler = useCallback(
        debounce((value) => {
            setCurrentPage(1);
            setDebouncedSearch(value);
        }, 500),
        [],
    );
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        debouncedSearchHandler(value);
    };

    const toggleParcelSelection = (id, warehouseCountryCode) => {
        setSelectedParcelIds((prev) =>
            prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id],
        );
        setSelectedParcelDetails((prev) =>
            prev.some((item) => item.id === id)
                ? prev.filter((pid) => pid.id !== id)
                : [...prev, { id, warehouseCountryCode }],
        );
    };

    console.log('selectedParcelIds', selectedParcelIds);

    const accumulateTotalDeclaredValue = (items) => {
        if (!items?.length) return [];
        return items.reduce((acc, item) => {
            const value = parseFloat(item.totalDeclaredValue || '0');
            return acc + value;
        }, 0);
    };

    const [
        combineParcelsPost,
        { data, error: CombineParcelsError, isLoading: isCombineParcelsLoading, isSuccess },
    ] = useCombineParcelsPostMutation();

    const handleCombine = async (checkboxData) => {
        try {
            if (selectedParcelIds.length < 2) {
                errorNotification('Please select at least 2 parcels to combine');
                return;
            }
            if (!warehouseId) {
                errorNotification('Please select a warehouse first');
                return;
            }

            const payload = {
                parcelIds: selectedParcelIds,
                warehouseId: warehouseId,
                removeTags: checkboxData?.removeTags || false,
                removeBoxes: checkboxData?.removeBoxes || false,
                markAsGift: checkboxData?.markAsGift || false,
            };

            const response = await combineParcelsPost(payload).unwrap();
            if (response?.message === 'Parcels combined successfully') {
                setSelectedParcelIds([]);
                successNotification('Parcel combining request submitted succesfully');
                setIsCombineParcelsPopup(false);
                setCombineParcels(false);
                refetch();
            }
        } catch (err) {
            errorNotification(err?.data?.message?.toString() || 'Failed to combine parcels');
        }
    };

    const handleCopy = (id, text) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1500);
    };

    // Filter drawer

    const [open, setOpen] = useState(false);
    const [sortBy, setSortBy] = useState('date');
    const [status, setStatus] = useState('ready');

    const onChange = (checkedValues) => {};
    const plainOptions = ['Processing', 'Ready to Ship'];

    const customSpinner = (
        <span className="text-[64px] text-[#1890ff]">
            <LoadingOutlined spin />
        </span>
    );

    const showFallback = (currentTab) => {
        if (currentTab === 'Incoming' && standaloneParcelsList?.length === 0 && !isFetching) {
            return true;
        }
        if (
            currentTab === 'At Warehouse' &&
            combinedParcelsList?.length === 0 &&
            standaloneParcelsList?.length === 0 &&
            !isFetching
        ) {
            return true;
        }
        if (
            currentTab === 'Out for Delivery' &&
            standaloneParcelsList?.length === 0 &&
            combinedParcelsList?.length === 0 &&
            !isFetching
        ) {
            return true;
        }
        if (
            currentTab === 'Delivered' &&
            standaloneParcelsList?.length === 0 &&
            combinedParcelsList?.length === 0 &&
            !isFetching
        ) {
            return true;
        }
        return false;
    };

    const listViewData = () => {
        if (selectedTab === 'Incoming') {
            return [...standaloneParcelsList];
        } else {
            const updatedStandaloneParcelList = standaloneParcelsList?.map((parcel) => {
                if (parcel.consolidationStatus === 'pending consolidation') {
                    return {
                        status:
                            selectedTab === 'Out for Delivery'
                                ? parcel?.shipmentStatus
                                : parcel?.consolidationStatus,
                        storeName: parcel?.storeName,
                        trackingNumber: parcel?.trackingNumber || '-',
                        arrivalDate: parcel?.updatedAt,
                        deliveryDate: '',
                        customs: parcel?.customs,
                    };
                } else {
                    return {
                        ...parcel,
                        status:
                            selectedTab === 'Out for Delivery'
                                ? parcel?.shipmentStatus
                                : parcel?.status,
                        arrivalDate: parcel?.createdAt,
                    };
                }
            });
            const updatedCombinedParcelList = combinedParcelsList?.map((parcel) => {
                return {
                    status:
                        selectedTab === 'Out for Delivery'
                            ? parcel?.shipmentStatus
                            : selectedTab === 'Delivered'
                            ? parcel?.status
                            : parcel?.consolidationStatus,
                    storeName: parcel?.parcels.map((p) => p.storeName).join(', '),
                    trackingNumber: parcel?.trackingNumber || '-',
                    arrivalDate: parcel?.updatedAt,
                    deliveryDate: '',
                    customs: parcel.parcels.map((item) => item.customs).flat(),
                };
            });
            return [...updatedStandaloneParcelList, ...updatedCombinedParcelList];
        }
    };

    console.log('selectedWarehouse', selectedWarehouse);

    return (
        <div className="w-full h-[100vh] bg-bg   max-sm:h-fit  max-sm:w-screen min-md:pt-20">
            <div className={'p-6 max-sm:p-2 max-sm:space-y-4 flex gap-6 h-full'}>
                {combineParcels ? (
                    <div className="bg-white py-6 max-sm:py-4 rounded-lg w-full space-y-4">
                        <div className="flex max-sm:flex-col max-sm:items-start max-sm:gap-5 items-center justify-between px-6 max-sm:px-4">
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 bg-gray-50 justify-center rounded-lg h-10 w-10 max-sm:h-7 max-sm:w-7">
                                    <ArrowLeftOutlined
                                        onClick={() => {
                                            setCombineParcels(false);
                                            navigate('/user/my-parcels');
                                        }}
                                        className="cursor-pointer"
                                    />
                                </div>
                                <Typography
                                    variant="h2"
                                    type="b2"
                                    className=" !text-black-500"
                                >
                                    Combine Parcels
                                </Typography>
                            </div>
                            <div className="border border-stroke rounded-lg px-3 py-2 cursor-pointer flex items-center gap-2 w-auto max-sm:w-full">
                                <img
                                    src={magnifyingGlass}
                                    alt=""
                                />
                                <input
                                    onChange={handleSearchChange}
                                    value={searchTerm}
                                    type="text"
                                    placeholder="Search by Parcel Name or Tracking Number..."
                                    className="outline-none text-sm placeholder:text-gray-400 min-w-[280px] max-w-[360px] w-full "
                                />
                            </div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-1 flex justify-around mx-6 max-sm:mx-4 overflow-x-auto ">
                            {warehouseData?.data?.map((option, index) => {
                                const countryFlag = getCountryFlag(option.country); // moved inside map

                                return (
                                    <div
                                        key={index}
                                        onClick={() => {
                                            setSelectedWarehouse(index);
                                        }}
                                        className={`flex gap-1 items-center text-xs cursor-pointer rounded-sm p-2 ${
                                            selectedWarehouse === index
                                                ? 'font-semibold text-primaryDark bg-white border-[1px] border-stroke'
                                                : 'text-lightGray'
                                        }`}
                                    >
                                        <div className="w-6 h-4">
                                            {countryFlag && (
                                                <img
                                                    src={countryFlag}
                                                    alt="country flag"
                                                    className="w-6 h-4.5"
                                                />
                                            )}
                                        </div>
                                        <h5
                                            className="text-nowrap text-sm font-medium ml-1.5"
                                            key={option.id}
                                        >
                                            {option.country} Warehouse
                                        </h5>
                                    </div>
                                );
                            })}
                        </div>

                        {combineParcelData?.data?.length !== 0 && !isCombineParcelFetching && (
                            <React.Fragment>
                                <div className="px-6 max-sm:px-4 ">
                                    <div className="space-y-0 max-sm:flex max-sm:flex-col max-sm:gap-3">
                                        {combineParcelData?.data?.map((data) => {
                                            const itemNames =
                                                data?.customs?.map((item) => item.itemName) || [];

                                            // Always show only the first item if not showing all
                                            const displayItems = showAllItems
                                                ? itemNames
                                                : itemNames.slice(0, 1);

                                            // Show remaining count if more than one item
                                            const remainingItems =
                                                itemNames.length > 1 ? itemNames.length - 1 : 0;

                                            // Calculate total price
                                            let totalPrice = 0;
                                            data?.customs?.forEach((item) => {
                                                totalPrice += Number(item?.totalDeclaredValue || 0);
                                            });

                                            console.log(
                                                { displayItems, remainingItems, totalPrice },
                                                data,
                                            );

                                            return (
                                                <div
                                                    key={data?.id}
                                                    className="flex flex-col sm:flex-row items-stretch border border-stroke rounded-xl bg-bg overflow-hidden"
                                                >
                                                    {/* Column 1: Checkbox (desktop-left) + Store Logo + Item Name (35%) */}
                                                    <div className="flex items-start gap-4 px-4 py-3 sm:w-[35%] border-b sm:border-b-0 sm:border-r border-gray-200">
                                                        {/* Desktop checkbox (left) */}
                                                        <div className="hidden sm:flex items-center pr-4 border-r border-gray-200 self-stretch h-full">
                                                            <Checkbox
                                                                checked={selectedParcelIds.includes(
                                                                    data?.id,
                                                                )}
                                                                onChange={() =>
                                                                    toggleParcelSelection(
                                                                        data?.id,
                                                                        warehouseId,
                                                                    )
                                                                }
                                                                className="custom-rounded-checkbox"
                                                            />
                                                        </div>

                                                        <img
                                                            src={
                                                                data?.storeName === 'Amazone'
                                                                    ? AmazoneIcon
                                                                    : ToteIcon
                                                            }
                                                            alt="store icon"
                                                            className="w-10 h-10 rounded bg-gray-100 p-1"
                                                        />

                                                        <div className="flex flex-col">
                                                            {displayItems.map((item, index) => (
                                                                <span
                                                                    key={index}
                                                                    className="text-base font-semibold text-black break-words whitespace-normal"
                                                                >
                                                                    {item?.charAt(0).toUpperCase() +
                                                                        item?.slice(1)}
                                                                </span>
                                                            ))}

                                                            {!showAllItems &&
                                                                remainingItems > 0 && (
                                                                    <div
                                                                        className="text-lightGray cursor-pointer hover:text-primaryDark"
                                                                        onClick={() =>
                                                                            setShowAllItems(true)
                                                                        }
                                                                    >
                                                                        <span className="text-sm text-black">
                                                                            +{remainingItems} more
                                                                        </span>
                                                                    </div>
                                                                )}

                                                            {showAllItems && (
                                                                <div
                                                                    className="text-lightGray cursor-pointer hover:text-primaryDark"
                                                                    onClick={() =>
                                                                        setShowAllItems(false)
                                                                    }
                                                                >
                                                                    <span className="text-sm text-black">
                                                                        Show less
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Mobile checkbox (right of header) */}
                                                        <div className="ml-auto sm:hidden">
                                                            <Checkbox
                                                                checked={selectedParcelIds.includes(
                                                                    data?.id,
                                                                )}
                                                                onChange={() =>
                                                                    toggleParcelSelection(
                                                                        data?.id,
                                                                        warehouseId,
                                                                    )
                                                                }
                                                                className="custom-rounded-checkbox"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Column 2: Tracking Number + Copy (35%) */}
                                                    <div className="flex flex-col justify-center gap-2 px-4 py-3 sm:w-[35%] border-b sm:border-b-0 sm:border-r border-gray-200">
                                                        <span className="text-xs text-gray-500">
                                                            Original Tracking Number
                                                        </span>
                                                        <div className="flex justify-between items-center gap-2">
                                                            <span className="text-base font-semibold break-words whitespace-normal">
                                                                {data?.trackingNumber}
                                                            </span>
                                                            <div className="relative text-gray-500 flex-shrink-0">
                                                                <img
                                                                    src={CopyIcon}
                                                                    alt="copy"
                                                                    className="w-5 h-5 cursor-pointer"
                                                                    onClick={() =>
                                                                        handleCopy(
                                                                            data?.id,
                                                                            data?.trackingNumber,
                                                                        )
                                                                    }
                                                                />
                                                                {copiedId === data?.id && (
                                                                    <span className="absolute top-6 left-1/2 -translate-x-1/2 text-[10px] bg-black text-white px-1 py-[2px] rounded">
                                                                        Copied!
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* --- WEIGHT + VALUE --- */}
                                                    <div className="flex sm:hidden justify-between sm:justify-center sm:items-center sm:px-4 sm:py-3 sm:w-[30%]  px-3 mt-3 sm:mt-0 pt-3 sm:pt-0">
                                                        <div className="flex flex-col items-start sm:items-center">
                                                            <span className="text-xs text-gray-500">
                                                                Weight
                                                            </span>
                                                            <span className="text-base font-semibold text-black">
                                                                {data?.weight}kgs
                                                            </span>
                                                        </div>

                                                        <div className="flex flex-col items-end sm:items-center">
                                                            <span className="text-xs text-gray-500">
                                                                Created At
                                                            </span>
                                                            <span className="text-base font-semibold text-black">
                                                                {data?.createdAt &&
                                                                    new Date(
                                                                        data.createdAt,
                                                                    ).toLocaleDateString('en-GB', {
                                                                        day: '2-digit',
                                                                        month: '2-digit',
                                                                        year: 'numeric',
                                                                    })}{' '}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Column 3: Weight (15%) */}
                                                    <div className="flex flex-col justify-center items-center px-4 py-3 border-r border-gray-200 sm:w-[15%] max-sm:hidden">
                                                        <span className="text-xs text-gray-500">
                                                            Weight
                                                        </span>
                                                        <span className="text-base font-semibold break-all text-center">
                                                            {data?.weight} kgs
                                                        </span>
                                                    </div>

                                                    {/* Column 4: Value (15%) */}
                                                    <div className="flex flex-col justify-center items-center px-4 py-3 sm:w-[15%] max-sm:hidden">
                                                        <span className="text-xs text-gray-500">
                                                            Created At
                                                        </span>
                                                        <span className="text-base font-semibold break-all text-center w-full">
                                                            {data?.createdAt &&
                                                                new Date(
                                                                    data.createdAt,
                                                                ).toLocaleDateString('en-GB', {
                                                                    day: '2-digit',
                                                                    month: '2-digit',
                                                                    year: 'numeric',
                                                                })}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                                <div className="border-t border-gray-200 mt-4 pt-4 flex justify-end mr-6 ">
                                    <Button
                                        onClick={() => setIsCombineParcelsPopup(true)}
                                        disabled={
                                            selectedParcelIds.length < 2 ||
                                            (selectedParcelDetails.length > 0 &&
                                                !selectedParcelDetails.every(
                                                    (item) =>
                                                        item.warehouseCountryCode ===
                                                        selectedParcelDetails[0]
                                                            ?.warehouseCountryCode,
                                                ))
                                        }
                                    >
                                        Combine Parcels
                                    </Button>
                                </div>
                            </React.Fragment>
                        )}

                        {combineParcelData?.data?.length === 0 && !isCombineParcelFetching && (
                            <div className="w-full h-[300px] flex items-center justify-center">
                                {/* <Typography type="b1">
                                    
                                </Typography> */}
                                <h2 className="text-2xl max-sm:text-xl text-center">
                                    Parcels Not Found for this Warehouse
                                </h2>
                            </div>
                        )}
                    </div>
                ) : (
                    <div
                        className={`bg-white p-6 max-sm:p-1 rounded-lg space-y-6 max-sm:space-y-4  !h-full   flex flex-col !relative ${
                            isViewPackage ? 'w-full' : 'w-full'
                        }`}
                    >
                        <div className="flex items-center justify-between max-sm:flex-wrap gap-4 py-0 px-2 h-auto">
                            <div className="flex justify-between max-sm:w-full">
                                {/* <h2 className="text-md font-medium">Manage your Parcels</h2> */}
                                {/* <div className="bg-bg rounded-lg p-1 flex gap-1 justify-between sm:hidden">
                                    <h5
                                        onClick={() => setIsListView(false)}
                                        className={`border-[1px] flex gap-1 border-stroke text-xs cursor-pointer rounded-sm p-2 ${!isListView
                                            ? 'font-semibold text-primaryDark bg-white'
                                            : 'text-lightGray'
                                            }`}
                                    >
                                        <img
                                            src={gridIcon}
                                            alt="grid-icon"
                                        />
                                    </h5>
                                    <h5
                                        onClick={() => setIsListView(true)}
                                        className={`border-[1px] flex gap-1 border-stroke text-xs cursor-pointer rounded-sm p-2 ${isListView
                                            ? 'font-semibold text-primaryDark bg-white'
                                            : 'text-lightGray'
                                            }`}
                                    >
                                        <img
                                            src={listIcon}
                                            alt="list-icon"
                                        />
                                    </h5>
                                </div> */}
                            </div>

                            <div className="flex items-center gap-2 max-sm:flex-wrap max-sm:justify-between">
                                <div className="max-sm:w-full flex  max-sm:justify-between sm:gap-2 ">
                                    <div className="border-[1px] border-stroke rounded-lg px-3 py-2 cursor-pointer flex gap-2 max-sm:w-1/2">
                                        <SearchOutlined className="h-6" />
                                        <input
                                            onChange={handleSearchChange}
                                            value={searchTerm}
                                            type="text"
                                            placeholder="Search"
                                            className="outline-none"
                                        />
                                    </div>

                                    {/* Filter Drawer */}
                                    <div
                                        onClick={() => setOpen(true)}
                                        type="primary"
                                        className="border-[1px] border-stroke rounded-lg p-2 cursor-pointer flex justify-center max-sm:hidden"
                                    >
                                        <img
                                            src={FilterIcon}
                                            alt="filter"
                                            className="h-6"
                                        />
                                    </div>
                                    <div className="flex items-center gap-1 sm:hidden">
                                        {' '}
                                        <div
                                            onClick={() => setOpen(true)}
                                            type="primary"
                                            className="border-[1px] border-stroke rounded-lg p-2 cursor-pointer flex justify-center "
                                        >
                                            <img
                                                src={FilterIcon}
                                                alt="filter"
                                                className="h-6"
                                            />
                                        </div>
                                        <div className="bg-bg rounded-lg p-1 flex gap-1 justify-between ">
                                            <h5
                                                onClick={() => setIsListView(false)}
                                                className={`border-[1px] flex gap-1 border-stroke text-xs cursor-pointer rounded-sm p-2 ${
                                                    !isListView
                                                        ? 'font-semibold text-primaryDark bg-white'
                                                        : 'text-lightGray'
                                                }`}
                                            >
                                                <img
                                                    src={gridIcon}
                                                    alt="grid-icon"
                                                />
                                            </h5>
                                            <h5
                                                onClick={() => setIsListView(true)}
                                                className={`border-[1px] flex gap-1 border-stroke text-xs cursor-pointer rounded-sm p-2 ${
                                                    isListView
                                                        ? 'font-semibold text-primaryDark bg-white'
                                                        : 'text-lightGray'
                                                }`}
                                            >
                                                <img
                                                    src={listIcon}
                                                    alt="list-icon"
                                                />
                                            </h5>
                                        </div>
                                    </div>
                                </div>
                                <Drawer
                                    className="m-5 rounded-xl !shadow-none"
                                    placement="right"
                                    onClose={() => setOpen(false)}
                                    open={open}
                                    width={340}
                                    closable={false}
                                    title={
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-md font-medium text-gray-800">
                                                Filters
                                            </h3>
                                            <button
                                                onClick={() => setOpen(false)}
                                                className="text-md text-gray-500 hover:text-black"
                                            >
                                                <CloseOutlined />
                                            </button>
                                        </div>
                                    }
                                    footer={
                                        <div className="flex justify-end px-4 py-2">
                                            <Button
                                                type="primary"
                                                className="!bg-gray-900"
                                                onClick={handleFilterApply}
                                            >
                                                Apply <img src={CheckApply} />
                                            </Button>
                                        </div>
                                    }
                                >
                                    <div className="space-y-6">
                                        {/* Sort By */}
                                        <div>
                                            <p className="font-medium text-gray-700 mb-2 !text-sm">
                                                Sort by
                                            </p>
                                            <Radio.Group
                                                onChange={handleSortByChange}
                                                value={
                                                    tempFilters.sortBy === 'name' ? 'name' : 'date'
                                                }
                                                className="!flex !flex-col gap-2"
                                            >
                                                <Radio value="name">Name</Radio>
                                                <Radio value="date">Date Added</Radio>
                                            </Radio.Group>
                                        </div>

                                        {/* Status */}
                                        <div>
                                            <p className="font-medium text-gray-700 mb-2">Status</p>
                                            <Checkbox.Group
                                                options={plainOptions}
                                                value={tempFilters.status}
                                                onChange={handleStatusChange}
                                            />
                                        </div>
                                    </div>
                                </Drawer>
                                <div
                                    className={`flex gap-4 max-sm:w-full  max-sm:mt-2 
    ${
        selectedTab === 'At Warehouse'
            ? 'max-sm:grid max-sm:grid-cols-2'
            : 'max-sm:justify-end max-sm:flex'
    }`}
                                >
                                    {selectedTab === 'At Warehouse' && (
                                        <div className="flex gap-4 ">
                                            <div
                                                onClick={() => setCombineParcels(true)}
                                                className="border-[1px] border-stroke rounded-lg max-sm:w-full p-[12px] cursor-pointer flex items-center max-sm:justify-center gap-[4px] "
                                            >
                                                <Typography
                                                    type="b4"
                                                    className="!font-medium !text-black-500"
                                                >
                                                    Combine Parcels
                                                </Typography>
                                                <ParcelBox
                                                    color="#1F2223"
                                                    className="!w-[13px] !h-[14px]"
                                                />
                                            </div>
                                        </div>
                                    )}
                                    <Button
                                        onClick={() => setIsAddParcelPopup(true)}
                                        type="primary"
                                        // disabled={userDetails?.isKycDone}
                                        className={`!bg-black ${
                                            selectedTab !== 'At Warehouse' && 'max-sm:!w-1/2'
                                        }`}
                                    >
                                        Add a New Parcel
                                        <PlusOutlined className="!w-[12px] !h-[12px]" />
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between h-auto">
                            <div className="flex items-center justify-between w-[84%] max-sm:w-[100%]">
                                <div className="bg-gray-50 rounded-lg p-1 flex gap-1 justify-evenly w-full max-sm:overflow-x-auto ">
                                    {parcelStatus?.map((option) => (
                                        <div
                                            key={option.id}
                                            className={`relative inline-flex  items-center justify-center text-nowrap  text-sm font-medium cursor-pointer rounded-sm p-3 gap-2 w-1/4 max-sm:w-auto max-sm:flex-shrink-0
 ${selectedTab === option.value ? 'text-primaryDark bg-white' : 'text-lightGray'}`}
                                            onClick={() => {
                                                setSelectedTab(option.value);
                                            }}
                                        >
                                            <Typography
                                                type="b3"
                                                className={`!font-medium ${
                                                    selectedTab === option.value
                                                        ? '!text-black-500'
                                                        : '!text-gray-800'
                                                }`}
                                            >
                                                {option.label}
                                            </Typography>

                                            {/* <p className="px-[2px] py-[1px] bg-red-500  rounded-full">
                                                {getMyParcelCount?.data[option.value] || 0}
                                            </p> */}

                                            <span className="min-w-[22px] min-h-[22px] rounded-full bg-gray-200 flex items-center justify-center pt-[2px]">
                                                <Typography
                                                    type="l4"
                                                    className="!font-medium "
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

                            <div className="bg-bg rounded-lg p-1 flex gap-1 justify-between max-sm:hidden  h-[100%] p-1.5">
                                <div
                                    onClick={() => setIsListView(false)}
                                    className={`py-[8px] px-[12px] flex items-center gap-[4px] cursor-pointer ${
                                        isListView
                                            ? ''
                                            : 'bg-white border-[1px] border-gray-50 rounded-[4px] cursor-pointer'
                                    }`}
                                >
                                    <Typography
                                        type="b3"
                                        className="!font-medium !text-black-500"
                                    >
                                        Grid
                                    </Typography>
                                    <span className="w-[16px] h-[16px] flex items-center justify-center">
                                        <img
                                            src={gridIcon}
                                            alt="grid icon"
                                        />
                                    </span>
                                </div>
                                <div
                                    onClick={() => setIsListView(true)}
                                    className={`py-[8px] px-[12px] flex items-center gap-[4px] cursor-pointer ${
                                        isListView
                                            ? 'bg-white border-[1px] border-gray-50 rounded-[4px] cursor-pointer'
                                            : ''
                                    }`}
                                >
                                    <Typography
                                        type="b3"
                                        className="!font-medium !text-black-500"
                                    >
                                        List
                                    </Typography>

                                    <span className="w-[16px] h-[16px] flex items-center justify-center">
                                        <img
                                            src={listIcon}
                                            alt="list-icon"
                                        />
                                    </span>
                                </div>
                            </div>
                        </div>

                        <section className="flex flex-col !h-full overflow-y-auto relative lg:pb-[20px] 2xl:pb-[0px] max-sm:pb-12 ">
                            <div
                                className="w-full"
                                // className={`relative ${
                                //   isViewPackage ? "w-[100%] max-sm:w-full" : "w-full"
                                // }`}
                            >
                                {/* Spinner overlay */}
                                {isFetching && !displayedParcels && (
                                    <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10">
                                        <Spin indicator={customSpinner} />
                                    </div>
                                )}

                                {isListView && (
                                    <IncomingParcelsListView
                                        selectedParcel={selectedParcel}
                                        setIsViewPackage={setIsViewPackage}
                                        parcelData={listViewData()}
                                        setSelectedParcel={setSelectedParcel}
                                        isDelivered={selectedTab === 'Delivered'}
                                        isDispatched={selectedTab === 'Out for Delivery'}
                                        atWareHouse={selectedTab === 'At Warehouse'}
                                        currentFilter={filters}
                                    />
                                )}

                                {!isListView && (
                                    <div
                                        className={`grid gap-[16px] items-start ${
                                            isViewPackage
                                                ? 'xl:grid-cols-2  max-sm:grid-cols-1'
                                                : 'grid-cols-3 max-sm:grid-cols-1'
                                        }`}
                                    >
                                        {standaloneParcelsList?.map((data) => (
                                            <ParcelCard
                                                key={data?.id}
                                                handleEditParcel={handleEditParcel}
                                                parcelData={data}
                                                setSelectedParcel={setSelectedParcel}
                                                isDelivered={selectedTab === 'Delivered'}
                                                isDispatched={selectedTab === 'Out for Delivery'}
                                                atWareHouse={selectedTab === 'At Warehouse'}
                                                setIsViewPackage={setIsViewPackage}
                                                setCombineParcels={setCombineParcels}
                                                setConsolidating={setConsolidating}
                                                data={data}
                                                selectedParcel={selectedParcel}
                                                setSelectedTab={setSelectedTab}
                                                userMembership={myParcelsList?.data?.userMembership}
                                            />
                                        ))}

                                        {combinedParcelsList?.map((data) => (
                                            <ConsolidatingParcelCard
                                                key={data?.id}
                                                handleEditParcel={handleEditParcel}
                                                parcelData={data}
                                                setSelectedParcel={setSelectedParcel}
                                                isDelivered={selectedTab === 'Delivered'}
                                                isDispatched={selectedTab === 'Out for Delivery'}
                                                atWareHouse={selectedTab === 'At Warehouse'}
                                                setIsViewPackage={setIsViewPackage}
                                                setCombineParcels={setCombineParcels}
                                                setConsolidating={setConsolidating}
                                                data={data}
                                                setSelectedTab={setSelectedTab}
                                                userMembership={myParcelsList?.data?.userMembership}
                                            />
                                        ))}
                                    </div>
                                )}

                                {showFallback(selectedTab) && (
                                    <div className="my-20 flex items-center justify-center text-center">
                                        <div className="flex flex-col items-center gap-6 w-[40%] max-sm:w-full">
                                            <div className="flex flex-col gap-2">
                                                <h2 className="font-semibold">
                                                    {selectedTab === 'Incoming'
                                                        ? 'No Incoming Parcels Yet'
                                                        : selectedTab === 'At Warehouse'
                                                        ? 'No Parcels at the Warehouse'
                                                        : selectedTab === 'Out for Delivery'
                                                        ? 'No Parcels Shipped Yet'
                                                        : 'No Parcels Delivered Yet'}
                                                </h2>
                                                <p className="text-lightGray text-xs">
                                                    {selectedTab === 'Incoming'
                                                        ? "It looks like no parcels have arrived at our warehouse for you yet. If you've placed an order, it will show up here once delivered."
                                                        : selectedTab === 'At Warehouse'
                                                        ? 'There are currently no parcels at our warehouse. Your parcels will appear here once they arrive and are processed.'
                                                        : selectedTab === 'Out for Delivery'
                                                        ? 'No parcels are currently out for delivery. Your parcels will appear here once they are dispatched for delivery.'
                                                        : "You haven't received any delivered parcels yet. Your delivered parcels will appear here once they are successfully delivered."}
                                                </p>
                                            </div>
                                            <Button
                                                onClick={() => setIsAddParcelPopup(true)}
                                                // disabled={!userDetails?.isKycDone}
                                            >
                                                Add a New Parcel <PlusOutlined />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>
                        <div className="w-full absolute  bottom-0   left-0 right-0 z-10 px-[24px] py-[10px] max-sm:relative max-sm:py-2 ">
                            {/* Pagination */}
                            {(myParcelsList?.data?.standaloneParcels.length > 0 ||
                                myParcelsList?.data?.combinedParcels.length > 0) && (
                                <CommonPagination
                                    currentPage={currentPage}
                                    setCurrentPage={setCurrentPage}
                                    pageSize={pageSize}
                                    setPageSize={setPageSize}
                                    totalItems={myParcelsList?.data?.total}
                                />
                            )}
                        </div>
                    </div>
                )}

                {/* {isViewPackage && (
                    <div className="bg-white py-6 max-sm:py-4 max-sm:hidden rounded-lg space-y-6 max-sm:space-y-4 flex flex-col justify-between md:w-full xl:!w-[480px] 2xl:!w-[480px] transition-all duration-300 ease-in-out transform animate-slide-in">
                        <ViewPackageDetail
                            selectedParcel={selectedParcel}
                            setIsViewPackage={setIsViewPackage}
                            isIncoming={selectedTab === 'Incoming'}
                            isDelivered={selectedTab === 'Delivered'}
                            isDispatched={selectedTab === 'Out for Delivery'}
                            atWareHouse={selectedTab === 'At Warehouse'}
                            isConsolidate={consolidating}
                            handleEditParcel={handleEditParcel}
                            setIsAddParcelPopup={setIsAddParcelPopup}
                            setDisableEditItem={setDisableEditItem}
                            disableEditItem={disableEditItem}
                        />
                    </div>
                )} */}

                <PackageViewWrapper
                    selectedParcel={selectedParcel}
                    setIsViewPackage={setIsViewPackage}
                    // isConsolidate={consolidating}
                    selectedTab={selectedTab}
                    consolidating={consolidating}
                    handleEditParcel={handleEditParcel}
                    setIsAddParcelPopup={setIsAddParcelPopup}
                    setDisableEditItem={setDisableEditItem}
                    disableEditItem={disableEditItem}
                    isViewPackage={isViewPackage}
                />
            </div>

            <AddIncomingParcels
                parcelData={parcelToEdit}
                handleCancel={handleCancelAddParcel}
                isModalOpen={isAddParcelPopup}
                isIncoming={selectedTab === 'Incoming'}
                disableList={disableEditItem}
            />
            <CombineParcelsPopup
                handleCancel={handleCancelCombineParcels}
                handleOk={handleCombine}
                isModalOpen={isCombineParcelsPopup}
                loading={isCombineParcelsLoading}
                selectedCount={selectedParcelIds.length}
            />
        </div>
    );
};

export default MyParcels;
