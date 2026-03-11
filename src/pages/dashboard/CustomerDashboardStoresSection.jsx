import { Typography } from '../../components/common';
import { useGetBrowserStoreItemsQuery } from '../usersPage/feature/BrowserStore';

const CustomerDashboardStoresSection = () => {
    const { data: BrowserData, isLoading, isError } = useGetBrowserStoreItemsQuery();
    const brands = BrowserData?.data?.data?.stores || [];
    return (
        <>
            <div className="bg-white rounded-lg p-6 max-sm:p-4 h-full col-span-1 max-sm:order-2 max-sm:col-span-2">
                <div className="flex flex-row justify-between">
                    <Typography
                        variant="h3"
                        type="b2"
                        className="!text-black-500 mb-4"
                    >
                        Browse Stores
                    </Typography>
                    <a
                        href="explore-stores"
                        rel="noreferrer"
                    >
                        <Typography
                            type="b3"
                            variant="p"
                            className="!text-black-500 text-wrap underline !font-medium"
                        >
                            Explore more
                        </Typography>
                    </a>
                </div>

                <div className="grid grid-cols-3 max-sm:grid-cols-2 gap-4">
                    {brands?.map((item, index) => (
                        <div
                            key={index}
                            className=" p-3 rounded-lg border border-gray-50 text-center bg-gray-100 "
                        >
                            {/* <div className="text-xs text-gray-500 mb-2">{item?.brandName}</div> */}
                            <a
                                target="_blank"
                                href={item?.brandLink}
                                rel="noreferrer"
                                className="h-12 rounded-sm flex justify-center items-center"
                            >
                                <img
                                    src={item?.brandLogoUrl}
                                    alt={item?.brandName}
                                    className="w-[158px] aspect-[2/1] object-contain"
                                />
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default CustomerDashboardStoresSection;
