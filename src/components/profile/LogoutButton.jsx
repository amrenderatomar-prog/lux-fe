import { Button, Typography } from '../common';
import SignOut from '../../../src/assets/icons/SignOut.svg';

export function LogoutButton({ onClick }) {
    return (
        <Button
            type="secondary"
            onClick={onClick}
            className="bg-white p-3 h-[56px] w-[143px] flex gap-2 justify-center items-center rounded-2xl cursor-pointer transition-shadow duration-300
            "
        >
            <Typography
                variant="h4"
                type="b2"
                className="!text-black-500"
            >
                Logout
            </Typography>
            <img
                src={SignOut}
                alt="sign out"
                className="cursor-pointer h-5 w-5"
            />
        </Button>
    );
}
