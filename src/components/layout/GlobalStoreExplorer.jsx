import { useState } from 'react';
import { ArrowRightOutlined, SearchOutlined } from '@ant-design/icons';
import { Input, Select } from 'antd';
import { useGetBrowserStoreItemsQuery } from '../../pages/usersPage/feature/BrowserStore';
import ExploreHeroImage1 from '../../assets/images/explore-store1.svg';
import ExploreHeroImage2 from '../../assets/images/explore-store2.svg';
import { Typography } from '../common/Typography/Typography';
import magnifyingGlass from '../../assets/icons/explore-stores/magnifyingGlass.svg';
const GlobalStoreExplorer = ({ onSearch = () => {}, allStores, categories, countries }) => {
    const { data: BrowserData, isLoading, isError } = useGetBrowserStoreItemsQuery();
    const brands = (allStores && allStores) || [];
    // console.log(brands);

    console.log("Brands", brands);

    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedCountry, setSelectedCountry] = useState(null);

    const filteredBrands = brands.filter((brand) => {
        if (selectedCategory !== null && selectedCategory !== undefined) {
            if (
                !brand.categories.includes(selectedCategory) &&
                selectedCategory !== 'All Categories'
            ) {
                return false;
            }
        }

        if (selectedCountry !== null && selectedCountry !== undefined) {
            if (brand.country !== selectedCountry) {
                return false;
            }
        }
        return true;
    });

    return (
        <div className="bg-white p-6 rounded-lg space-y-6 max-sm:p-4 max-sm:space-y-4 h-max">
            {/* Header Section */}
            <div className="flex">
                <div className="w-full py-8 px-4 md:px-10 max-sm:pt-0 ">
                    <div className="flex flex-col md:flex-row items-center justify-center">
                        {/* Left side illustration */}
                        {/* <div className="mb-6 md:mb-0 max-sm:hidden">
                            <img
                                src={ExploreHeroImage1}
                                alt="Woman using laptop"
                                className="w-[183px] max-sm:w-20"
                            />
                        </div> */}

                        {/* Center content */}
                        <div className="w-[490px] max-sm:w-full md:w-2/4 text-center mb-6 md:mb-0">
                            <Typography
                                variant="h1"
                                type="b1"
                                className="text-2xl md:text-3xl max-sm:text-xl  mb-3 !text-black-500"
                            >
                                Discover & Shop from Global Stores
                            </Typography>
                            <Typography
                                variant="p"
                                type="b4"
                                className="text-lightGray px-3 text-xs mb-10 max-w-lg mx-auto !font-normal max-sm:mb-4 max-sm:w-full"
                            >
                                Explore a variety of stores from different countries and categories.
                                Find top luxury brands, essential goods, and trending retailers
                                worldwide.
                            </Typography>

                            {/* Search input */}
                            <div className="max-w-lg mx-auto">
                                <Input
                                    onChange={(e) => onSearch(e.target.value)}
                                    size="large"
                                    placeholder="Search for stores, brands, or categories..."
                                    prefix={
                                        <img
                                            src={magnifyingGlass}
                                            alt="magnifyingGlass.svg"
                                            className=" size-4 mr-2"
                                        />
                                    }
                                    className="rounded-lg py-2 placeholder-gray-800 custom-input !bg-bg text-lightGray text-xs !border !border-stroke !outline-none"
                                />
                            </div>
                        </div>

                        {/* <div className="flex justify-between max-sm:w-full"> */}
                            {/* Left side illustration */}
                            {/* <div className="w-full flex justify-center max-sm:justify-start sm:hidden">
                                <img
                                    src={ExploreHeroImage1}
                                    alt="Woman using laptop"
                                    className="w-[183px] max-sm:w-20 border-2"
                                />
                            </div> */}
                            {/* Right side illustration */}
                            {/* <div className="w-full flex justify-center max-sm:justify-end">
                                <img
                                    src={ExploreHeroImage2}
                                    alt="Shopping illustration"
                                    className="w-[183px] max-sm:w-20"
                                />
                            </div> */}
                        {/* </div> */}
                    </div>
                </div>
            </div>

            {/* Featured Stores Section */}
            <div className="">
                <Typography
                    variant="h3"
                    type="b2"
                    className="!text-black-500 text-base mb-4"
                >
                    Featured Stores Around the World
                </Typography>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 ">
                    {brands?.length > 0 ? (
                        brands?.map(
                            (store) =>
                                store?.isFeatured && (
                                    <div
                                        key={store?.id}
                                        className="bg-bg p-4 rounded-lg aspect-[330/144] "
                                    >
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2">
                                                <div className="bg-white h-10 w-10 flex justify-center items-center gap-4">
                                                    <img
                                                        src={store?.brandLogoUrl}
                                                        alt={store?.brandName}
                                                        className="h-6 mx-auto object-contain"
                                                    />
                                                </div>
                                                <Typography
                                                    variant="P"
                                                    type="b3"
                                                    className="!text-black-500"
                                                >
                                                    {store?.brandName}
                                                </Typography>
                                            </div>
                                            <a
                                                target="_blank"
                                                href={store?.brandLink}
                                                rel="noreferrer"
                                            >
                                                <ArrowRightOutlined className="text-gray-400 mt-1 -rotate-45" />
                                            </a>
                                        </div>
                                        <div className="flex justify-between">
                                            <div className="flex flex-col">
                                                <div className="text-lightGray text-xs mb-1">
                                                    Country
                                                </div>
                                                <Typography
                                                    variant="p"
                                                    type="b3"
                                                    className="!text-black-500 text-sm font-semibold capitalize"
                                                >
                                                    {store?.country.length > 3
                                                        ? store?.country.charAt(0).toUpperCase() +
                                                          store?.country.slice(1).toLowerCase()
                                                        : store?.country.toUpperCase()}
                                                </Typography>
                                            </div>
                                            <div className="flex flex-col">
                                                <div className="text-lightGray text-xs mb-1">
                                                    Category
                                                </div>
                                                <Typography
                                                    variant="p"
                                                    type="b3"
                                                    className="!text-black-500 text-sm font-semibold capitalize"
                                                >
                                                    {store?.categories?.[0]}
                                                </Typography>
                                            </div>
                                        </div>
                                    </div>
                                ),
                        )
                    ) : (
                        <div className="col-span-full text-center text-lightGray text-lg">
                            No featured stores found
                        </div>
                    )}
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
                <Select
                    placeholder="Categories"
                    className="custom-select-filter"
                    popupClassName="custom-select-filter-dropdown"
                    options={categories.map((cat) => ({
                        label: cat,
                        value: cat,
                    }))}
                    onChange={(value) => setSelectedCategory(value)}
                    allowClear
                />
                <Select
                    placeholder="Countries"
                    className="custom-select-filter"
                    popupClassName="custom-select-filter-dropdown"
                    options={countries.map((country) => ({
                        label:
                            country.length > 3
                                ? country.charAt(0).toUpperCase() + country.slice(1).toLowerCase()
                                : country.toUpperCase(),
                        value: country,
                    }))}
                    onChange={(value) => setSelectedCountry(value)}
                    allowClear
                />
            </div>

            {/* Filtered Store Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filteredBrands.length > 0 ? (
                    filteredBrands?.map((store) => (
                        <div
                            key={store?.id}
                            className="bg-bg p-4 rounded-lg border border-stroke flex justify-center items-center"
                        >
                            <a
                                target="_blank"
                                href={store?.brandLink}
                                rel="noreferrer"
                                className="w-full h-20 flex justify-center items-center p-2 hover:bg-gray-50 transition-colors rounded-md"
                            >
                                <img
                                src={store?.brandLogoUrl}
                                alt={store?.brandName}
                                className="max-h-full max-w-full object-contain"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                }}
                                />
                                <div className="hidden text-sm text-gray-500 font-medium justify-center items-center">
                                {store?.brandName}
                                </div>
                            </a>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full text-center text-lightGray text-lg">
                        No stores found
                    </div>
                )}
            </div>
        </div>
    );
};

export default GlobalStoreExplorer;
