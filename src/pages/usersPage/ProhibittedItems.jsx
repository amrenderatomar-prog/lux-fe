import { useState, useEffect } from 'react';
import { Select } from 'antd';
import ProhibittedIcon from '../../assets/icons/ProhibittedIcon.svg';
import { useGetProhibitedCountriesQuery, useGetProhibitedItemsQuery } from './feature/userApi';
import { Typography } from '../../components/common/Typography/Typography';
import nomark from '../../assets/icons/prohibited-items/no-mark.svg';
const ProhibitedItems = () => {
    const [selectedFrom, setSelectedFrom] = useState(null);
    const [selectedTo, setSelectedTo] = useState(null);
    const [availableCountries, setAvailableCountries] = useState([]);

    const { data: countryData, isLoading: isLoadingCountries } =
        useGetProhibitedCountriesQuery(selectedFrom);

    const {
        data: prohibitedData,
        isLoading: isLoadingItems,
        error,
    } = useGetProhibitedItemsQuery(
        selectedFrom && selectedTo ? { from: selectedFrom, to: selectedTo } : { from: '', to: '' },
    );

    useEffect(() => {
        if (countryData?.data?.from && !selectedFrom) {
            setAvailableCountries(countryData.data.from);
        }
    }, [countryData?.data?.from, selectedFrom]);

    const sortCountryByAlphabeticalOrder = (countries = []) => {
        return [...countries].sort((a, b) =>
            a.localeCompare(b, undefined, { sensitivity: 'base' }),
        );
    };

    function toTitleCase(str) {
        if (!str) return "";

        const smallWords = ["of", "the", "in", "on", "and", "for", "at", "to", "by", "with"];

        return str
            .toLowerCase()
            .split(" ")
            .map((word, index) => {
                if (smallWords.includes(word) && index !== 0) {
                    return word; // keep small words lowercase if not first
                }
                return word.charAt(0).toUpperCase() + word.slice(1);
            })
            .join(" ");
    }

    const toCountries = selectedFrom ? sortCountryByAlphabeticalOrder(countryData?.data?.to) : [];

    return (
        <div className="w-full p-6 max-sm:p-4 h-[calc(100vh)] max-sm:h-fit overflow-y-auto bg-bg min-md:pt-20">
            <div className="bg-white p-6 pt-10 max-sm:p-4 rounded-lg h-max">
                <div className="flex justify-center mt-4 mb-6">
                    <div className="w-1/2 max-sm:w-full text-center flex flex-col gap-2">
                        <Typography
                            variant="h2"
                            type="b1"
                            className="text-2xl !text-black-500"
                        >
                            Prohibited Items List
                        </Typography>
                        <Typography
                            variant="p"
                            type="b4"
                            className="!font-normal text-xs !text-gray-800 px-24 max-sm:px-3"
                        >
                            Stay informed before you ship. Here’s a list of items that cannot be
                            stored or shipped due to safety and regulatory restrictions. Always
                            double-check to avoid delays or penalties.
                        </Typography>
                    </div>
                </div>

                {/* Dropdowns */}
                <div className="flex gap-6">
                    <div className="flex flex-col gap-2 w-full">
                        <Typography
                            variant="h6"
                            type="b4"
                            className=" !text-gray-800 !font-normal text-xs"
                        >
                            Where is the package from?
                        </Typography>
                    
                        <Select
                            placeholder="Select country"
                            options={availableCountries.map((item) => ({
                                label: toTitleCase(item),
                                value: item,
                            }))}
                            onChange={(val) => {
                                setSelectedFrom(val);
                                setSelectedTo(null); // reset destination when origin changes
                            }}
                            value={selectedFrom}
                            loading={isLoadingCountries && !selectedFrom}
                            showSearch
                        // className="custom-select-filter"
                        />
                    </div>

                    <div className="flex flex-col gap-2 w-full">
                        <Typography
                            variant="h6"
                            type="b4"
                            className=" !text-gray-800 !font-normal text-xs"
                        >
                            Which country to deliver it to?
                        </Typography>
                        <Select
                            placeholder={selectedFrom ? 'Select country' : 'Select a country first'}
                            options={toCountries.map((item) => ({
                                label: toTitleCase(item),
                                value: item,
                            }))}
                            onChange={setSelectedTo}
                            value={selectedTo}
                            // disabled removed here
                            className="custom-select-filter"
                            showSearch
                        />
                    </div>
                </div>

                {/* Items */}
                {selectedFrom && selectedTo && (
                    <div className="grid grid-cols-4 max-sm:grid-cols-2 gap-6 mt-6">
                        {isLoadingItems ? (
                            <p>Loading items...</p>
                        ) : error ? (
                            <p className="text-red-500">Failed to load items.</p>
                        ) : prohibitedData?.data?.data?.item?.length ? (
                            prohibitedData.data.data.item.map((item, index) => (
                                <div
                                    className="col-span-1 mb-4"
                                    key={index}
                                >
                                    <div className="flex gap-2 mb-4">
                                        <img
                                            src={item.image ?? nomark}
                                            alt="ProhibitedIcon"
                                            className="h-6 w-6"
                                        />
                                        <Typography
                                            variant="h5"
                                            type="b3"
                                            className="font-semibold"
                                        >
                                            {item?.category || 'Prohibited Item'}
                                        </Typography>
                                    </div>
                                    <Typography
                                        variant="p"
                                        type="b4"
                                        className="!text-gray-800 !font-normal text-xs"
                                    >
                                        {item.description}
                                    </Typography>
                                </div>
                            ))
                        ) : (
                            <p>No prohibited items found.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProhibitedItems;
