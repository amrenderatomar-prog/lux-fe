import { STATUS_COLOR } from '../../lib/tableConstent';

const StatusCard = ({ value }) => (
    <div
        className={`${STATUS_COLOR[value]} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
    >
        {value}
    </div>
);
export default StatusCard;
