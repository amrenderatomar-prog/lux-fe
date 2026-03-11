// src/components/UserSelectWithInfiniteScroll.jsx

import { Select, Spin } from 'antd';
import { useState, useEffect, useCallback } from 'react';
import { useGetUsersListQuery } from '../pages/userManagement/feature/userManagementApi';
import { useDebounce } from 'use-debounce';

const PAGE_SIZE = 10;

const UserSelectWithInfiniteScroll = ({
    // value,
    onChange,
    className,
    popupClassName,
    placeholder = 'Select User ID',
    showSearch = true,
    sendAllUsersToParent,
}) => {
    const [page, setPage] = useState(1);
    const [allUsers, setAllUsers] = useState([]);
    const [searchedUser, setSearchedUser] = useState('');
    const [debouncedSearchedUser] = useDebounce(searchedUser, 1000);
    const { data: pageData, isFetching } = useGetUsersListQuery(
        { page, limit: PAGE_SIZE, search: debouncedSearchedUser },
        { skip: false },
    );
    const [value, setValue] = useState('');
    if(page===1){
        sendAllUsersToParent(pageData?.data?.users);
    }

    useEffect(() => {
        if (pageData?.data?.users) {
            setAllUsers((prev) =>
                page === 1 ? pageData.data.users : [...prev, ...pageData.data.users],
            );
            sendAllUsersToParent(allUsers)
        }
    }, [pageData, page, debouncedSearchedUser]);

    const handlePopupScroll = useCallback(
        (e) => {
            const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
            if (scrollHeight - scrollTop - clientHeight < 20 && !isFetching) {
                setPage((curr) => curr + 1);
            }
        },
        [isFetching],
    );

    return (
        <Select
            mode="input"
            value={value}
            onChange={(v) => {
                setValue(v);
                onChange(v);
                setSearchedUser('');
            }}
            onSearch={(value) => {
                setSearchedUser(value);
            }}
            showSearch={showSearch}
            filterOption={false} // To support server-side filtering
            options={allUsers.map((u, i) => ({ value: u.id, label: `U-${u.id}${u?.fullName? "- "+u?.fullName:""}`, key: i }))}
            notFoundContent={isFetching ? <Spin size="small" /> : null}
            onPopupScroll={handlePopupScroll}
            className={className}
            popupClassName={popupClassName}
            placeholder={placeholder}
            style={{ width: '100%' }}
            onDeselect={() => {
                setValue('');
                setSearchedUser('');
            }}
        />
    );
};

export default UserSelectWithInfiniteScroll;
