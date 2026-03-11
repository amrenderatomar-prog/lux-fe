import copy from '../../assets/icons/Copy.svg';
import { successNotification } from '../Modals/notifications';

const CopyComponent = ({ text }) => {
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        successNotification('Copied');
    };

    return (
        <div
            onClick={handleCopy}
            className="cursor-pointer"
        >
            <img
                src={copy}
                alt="copy"
                className="w-5"
            />
        </div>
    );
};

export default CopyComponent;
