import searchIcon from '../../../assets/icons/search_icon.svg';

export function CustomSearch({ value, onChange, placeholder = 'Search' }) {
    return (
        <div className="border-[1px] border-stroke rounded-lg w-[240px] flex gap-1 p-3 cursor-pointer">
            <img
                src={searchIcon}
                alt="search icon"
            />
            <input
                value={value}
                onChange={onChange}
                type="text"
                placeholder={placeholder}
                className="outline-none w-full"
            />
        </div>
    );
}
