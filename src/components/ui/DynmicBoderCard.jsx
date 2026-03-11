import CopyComponent from './CopyComponent';

const DynmicBoderCard = ({ title, value, imgSrc, copy = false, customComponent }) => {
    const renderValue = () => {
        if (customComponent) {
            return customComponent;
        }
        if (imgSrc) {
            return (
                <div className="w-20 h-auto">
                    <img
                        src={imgSrc}
                        className="w-fit"
                        alt={title}
                    />
                </div>
            );
        }
        return <div className="text-primaryDark font-semibold max-w-[220px]">{value}</div>;
    };

    return (
        <div className="relative flex flex-col w-full p-6 border-r border-stroke">
            {copy && (
                <div className="absolute right-6 cursor-pointer top-6">
                    <CopyComponent text={value} />
                </div>
            )}
            <div className="text-lightGray text-xs mb-2">{title}</div>
            {renderValue()}
        </div>
    );
};
export default DynmicBoderCard;
