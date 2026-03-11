import { Typography } from "../Typography/Typography";


export function TableRenderer ({data, variant="p", type="b3", isHeader=false}) {
    return (
        <Typography
        variant={variant}
        type={isHeader?"b4":type}
        className={`${isHeader? "!text-black-500 !font-normal":"!text-gray-800"}`}
        >
            {data}
        </Typography>
    )
}