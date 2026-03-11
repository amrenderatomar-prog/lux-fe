const BorderCard = ({ children, className = '', style = {}, ...rest }) => {
    return (
        <div
            className={`p-6 border border-stroke rounded-2xl ${className}`}
            style={style}
            {...rest}
        >
            {children}
        </div>
    );
};
export default BorderCard;
