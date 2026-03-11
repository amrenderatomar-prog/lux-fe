const REGISTER = '/users/register';
const LOGIN = '/users/login';
const USER_INFO = '/users/get-user-info';
const ADDRESSES = '/address';
const WAREHOUSE_ADDRESE = '/address/warehouses';
const UPDATE_USER = '/users/update-user';
const EDIT_USER_EMAIL = '/users/edit-email';
const VERIFY_EMAIL = '/users/verify-email-update';
const MY_PARCELS = '/parcels';
const DISCOUNTS = '/discounts';
const SUMSUB_LINK = '/users/generate-sumsub-link';
const PARCELS = '/parcels/admin/all';
const PARCEL_EXPORT_CSV = 'parcels/export/csv';
const USERS = '/users';
const USER_PARCEL = '/parcels/get-parcels';
const ACCOUNT_STATUS = '/account-status';
const CHECK_IP = 'users/check-location';
const ADD_PARCEL = '/parcels/admin';
const STORES = '/stores';
const STORES_COUNTRIES = '/stores/countries';
const STORES_CATEGORIES = '/stores/categories';
const COMBINE_PARCEL = '/combine-parcels';
const ADMIN_COMBINE_PARCEL = '/combine-parcels/admin';
const GET_COMBINE_PARCEL = '/parcels/warehouse';
const GET_COMBINE_MULTIPLE_PARCEL = '/parcels/admin/warehouse';
const SHIPPING_RATE_UPLOAD = '/shipping-rates/upload';
const UPLOAD_PARCELS = '/parcels/upload';
const SHIPPING_RATE = '/shipping-rates';
const PARCEL_BY_ID = '/parcels';
const CONSOLIDATED_PARCEL_BY_ID = '/combine-parcels';
const PROHIBITED_COUNTRY_FROM = '/prohibited-items/distinct-routes';
const PROHIBITED_ITEMS = '/prohibited-items';
const ADMIN_PARCEL_DASHBOARD = '/parcels/admin-dashboard';
const FINANCE_LISTING = '/transactions';
const MEMBERSHIP_ITEMS = '/membership';
const BROWSER_STORE = '/stores';
const PARCEL_LOGS = 'parcel-logs';
const GENERATE_SUMSUB_TOKEM = '/users/generate-sumsub-access-token';
const ORDERS = '/orders';
const RAZORPAY_CREATE_ORDER = '/payments/razorpay/create-order';
const RAZORPAY_VERIFY_ORDER = '/payments/razorpay/verify';
const COMBINE_PARCEL_LIST = '/parcels/combine';
const PARCELS_SUMMARY = '/parcels/summary';
const TRANSACTION_SUMMARY = '/transactions/summary';
const TRANSACTIONS_REVENUE = '/transactions/revenue';
const SHIPMENT_ESTIMATE_UPLOAD = '/shipping-rates/calculate';
const GET_SHIPMENT_TRACKING = '/parcels/shipments';
const GET_CSV_FILE_DOWNLOAD = 'parcels/export/csv';
const DISCOUNTS_PARCEL = '/discounts/calculate';
const NOTIFICATION = '/notification';
const NOTIFICATION_ALL = '/notification/all';
const NOTIFICATION_MARK_READ = '/notification/mark-read';
const INVOICEANDPAYMEMT = '/transactions/invoices';
const ORDERANDINVOICE = '/orders/invoice';
// Checkout.com removed — backend now uses Razorpay only
const PARCEL_MANAGEMENT_EXPORT_CSV = 'parcels/export/csv';
const COMBINE_PARCEL_LOGS = '/combine-parcel-logs';

const READ_ALL_USER_NOTIFICATION = '/notification/mark-all-read';
const READ_ALL_ADMIN_NOTIFICATION = '/notification/mark-all-admin-read';

const GENERATE_DIDIT_SESSION = '/users/generate-didit-session';

export {
    REGISTER,
    LOGIN,
    USER_INFO,
    WAREHOUSE_ADDRESE,
    MY_PARCELS,
    UPDATE_USER,
    EDIT_USER_EMAIL,
    VERIFY_EMAIL,
    DISCOUNTS,
    PARCELS,
    ADDRESSES,
    SUMSUB_LINK,
    USERS,
    ADD_PARCEL,
    STORES,
    STORES_COUNTRIES,
    STORES_CATEGORIES,
    COMBINE_PARCEL,
    GET_COMBINE_PARCEL,
    GET_COMBINE_MULTIPLE_PARCEL,
    ADMIN_COMBINE_PARCEL,
    SHIPPING_RATE,
    SHIPPING_RATE_UPLOAD,
    UPLOAD_PARCELS,
    PARCEL_BY_ID,
    CONSOLIDATED_PARCEL_BY_ID,
    PROHIBITED_COUNTRY_FROM,
    PROHIBITED_ITEMS,
    ADMIN_PARCEL_DASHBOARD,
    FINANCE_LISTING,
    MEMBERSHIP_ITEMS,
    BROWSER_STORE,
    PARCEL_LOGS,
    GENERATE_SUMSUB_TOKEM,
    CHECK_IP,
    ORDERS,
    USER_PARCEL,
    RAZORPAY_CREATE_ORDER,
    RAZORPAY_VERIFY_ORDER,
    COMBINE_PARCEL_LIST,
    PARCELS_SUMMARY,
    PARCEL_EXPORT_CSV,
    SHIPMENT_ESTIMATE_UPLOAD,
    GET_SHIPMENT_TRACKING,
    GET_CSV_FILE_DOWNLOAD,
    TRANSACTION_SUMMARY,
    DISCOUNTS_PARCEL,
    TRANSACTIONS_REVENUE,
    NOTIFICATION,
    NOTIFICATION_ALL,
    NOTIFICATION_MARK_READ,
    ORDERANDINVOICE,
    INVOICEANDPAYMEMT,
    ACCOUNT_STATUS,

    PARCEL_MANAGEMENT_EXPORT_CSV,
    COMBINE_PARCEL_LOGS,
    READ_ALL_USER_NOTIFICATION,
    READ_ALL_ADMIN_NOTIFICATION,
    GENERATE_DIDIT_SESSION,
};
