import { Typography } from "../common";

export function Recentfilter(filterData) {
    const keys = Object.keys(filterData).filter(key => {
        const value = filterData[key];
        return value !== null && value !== undefined && value !== '' && value !== 0;
    });
    
    return (
        <div className="flex gap-1">
            {keys.map((key, index)=>{
                return (
                    <Typography
                        key={index}
                        variant="h6"
                        type="b4"
                        className="border-[1px] border-stroke !text-gray-800 !font-normal rounded-sm py-2 px-3">
                        {key} : {filterData[key]}
                    </Typography>
                )
            })}
        </div>
    )
}