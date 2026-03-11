import { useCallback, useState } from 'react';
import GlobalStoreExplorer from '../../components/layout/GlobalStoreExplorer';
import {
    useGetStoreCategoriesQuery,
    useGetStoreCountriesQuery,
    useGetStoresQuery,
} from './feature/userApi';
import { debounce } from 'lodash';

const ExploreStores = () => {
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const queryParams = {};

    if (selectedCountry) queryParams.country = selectedCountry;
    if (selectedCategory) queryParams.category = selectedCategory;
    if (debouncedSearch) queryParams.search = debouncedSearch;

    const { data: storesList } = useGetStoresQuery({
        params: queryParams,
    });

    const { data: categoriesList } = useGetStoreCategoriesQuery({});
    const { data: countriesList } = useGetStoreCountriesQuery({});
    const allData = storesList?.data?.data?.stores || [];
    const allCategories = categoriesList?.data?.data;
    const allCountries = countriesList?.data?.data;

    // Debounce the search input
    const debouncedSearchHandler = useCallback(
        debounce((value) => {
            setDebouncedSearch(value);
        }, 500),
        [],
    );
    const handleSearchChange = (value) => {
        debouncedSearchHandler(value);
    };

    return (
        <div className="p-6 max-sm:p-4 bg-bg space-y-6 max-sm:space-y-4 h-[calc(100vh)] max-sm:h-fit overflow-y-auto min-md:pt-20">
            <GlobalStoreExplorer
                featuredStores={allData?.isFeatured || []}
                allStores={(allData && allData) || []}
                categories={allCategories || []}
                countries={allCountries || []}
                onCategorySelect={(cat) => setSelectedCategory(cat)}
                onCountrySelect={(ct) => setSelectedCountry(ct)}
                onSearch={handleSearchChange}
            />
        </div>
    );
};

export default ExploreStores;
