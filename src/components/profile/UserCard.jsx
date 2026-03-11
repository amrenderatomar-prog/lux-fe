import { Typography } from '../common';
import UserIcon from '../../assets/icons/user-profile/UserIcon.svg';
import AvatarSparkle from '../../assets/icons/user-profile/avatarsparkle.svg';
import { useNavigate } from 'react-router-dom';

export function UserCard({ userDetails, isPremium = false }) {
    const navigate = useNavigate();
    return (
        <div
            className="flex items-center gap-4 cursor-pointer h-11"
            onClick={() => navigate('/user/profile')}
        >
            <div
                className={` bg-gray-100 relative size-11 flex items-center justify-center rounded-full border ${isPremium ? 'border-[#a3bf55]' : 'border-stroke'
                    }`}
            >
                {/* <Avatar className='object-contain w-full' src={userDetails.profileImage ?? UserIcon} /> */}
                <img src={userDetails?.profileImage ?? UserIcon} alt="User Avatar" className='object-cover w-full h-full rounded-full' />
                <img
                    src={AvatarSparkle}
                    alt=""
                    className={`absolute size-5 -bottom-[0px] -right-[5.5px] ${!isPremium && 'hidden'
                        }  `}
                />
            </div>
            <div className=" h-11 max-sm:hidden  flex items-center">
                {userDetails?.isKycDone && (
                    <div className=" flex flex-col">
                        <Typography
                            variant="h6"
                            type="b3"
                            className="text-sm  !text-black-500"
                        >
                            {userDetails.fullName || 'User Name'}
                        </Typography>

                        <Typography
                            variant="span"
                            type="b4"
                            className="!font-normal  !text-gray-800"
                        >
                            {userDetails.email}
                        </Typography>
                    </div>
                )}
            </div>
        </div>
    );
}
