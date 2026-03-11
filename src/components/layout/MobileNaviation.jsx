import { useLocation, Link } from 'react-router-dom';
import NavDashboardIcon from '../../assets/icons/NavDashboardIcon.svg';
import NavAddressIcon from '../../assets/icons/NavAddressIcon.svg';
import NavParcelIcon from '../../assets/icons/NavParcelIcon.svg';
import NavNotificationIcon from '../../assets/icons/NavNotificationIcon.svg';
import CalculatorIcon from '../../assets/icons/Calculator.svg';

const MobileNaviation = () => {
    const { pathname } = useLocation();

    return (
        <div className="bottom-navbar bg-bg md:hidden border-t border-gray-800 w-screen flex text-lightGray text-[10px] z-10">
            <Link
                to="/user/dashboard"
                className={`flex flex-col gap-1 p-2 items-center w-full rounded-lg hover:bg-bg ${pathname === '/user/dashboard' ? 'bg-[#F7F8F8]' : ''
                    }`}
            >
                <img
                    src={NavDashboardIcon}
                    alt="dashboard"
                    className="h-6 w-6"
                />
                <h5>Dashboard</h5>
            </Link>
            <Link
                to="/user/my-parcels"
                className={`flex flex-col gap-1 p-2 items-center w-full rounded-lg hover:bg-bg ${pathname === '/user/my-parcels' ? 'bg-[#F7F8F8]' : ''
                    }`}
            >
                <img
                    src={NavParcelIcon}
                    alt="parcel"
                    className="h-6 w-6"
                />
                <h5>My Parcels</h5>
            </Link>

            <Link
                to="/user/shipping-calculator"
                className={`flex flex-col gap-1 p-2 items-center w-full rounded-lg hover:bg-bg ${pathname === '/user/shipping-calculator' ? 'bg-[#F7F8F8]' : ''
                    }`}
            >
                <img
                    src={CalculatorIcon}
                    alt="address"
                    className="h-6 w-6"
                />
                <h5>Calculator</h5>   
            </Link>

            <Link
                to="/user/notifications"
                className={`flex flex-col gap-1 p-2 items-center w-full rounded-lg hover:bg-bg ${pathname === '/user/notifications' ? 'bg-[#F7F8F8]' : ''
                    }`}
            >
                <img
                    src={NavNotificationIcon}
                    alt="notification"
                    className="h-6 w-6"
                />
                <h5>Notifications</h5>
            </Link>
        </div>
    );
};

export default MobileNaviation;
