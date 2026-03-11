export const PAGE_SIZE = 10;
export const CURRENCY = 'INR';

export const theme = {
    token: {
        colorPrimary: 'var(--color-lime)',
        controlOutline: 'var(--color-lime)',
    },

    components: {
        Input: {
            activeBorderColor: 'var(--color-lime)',
            hoverBorderColor: 'var(--color-lime)',
        },
    },
};

export const KYC_STATUS = {
    pending: 'KYC Pending',
    success: 'KYC Verified',
};

export const DATE_FORMAT_DISPLAY = `Do MMM, YYYY`; // 18TH MAY, 2023
export const DATE_FORMAT_FULL = 'Do MMM, YYYY, h:mm a'; // 18TH MAY, 2023, 2:00 pm

export const SHIPMENT_STATUS = {
    pending: 'Pending',
    shipped: 'Shipped',
    dispatched: 'Dispatched',
    delivered: 'Delivered',
};

export const SIGNUP_MESSAGES = {
    LOGIN_EXISTING_USER: 'Already registered successfully login',
    SIGNUP_NEW_USER: 'Create a new account',
};
