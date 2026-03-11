import moment from 'moment';
import { DATE_FORMAT_DISPLAY } from '../constants/constants';

export default function formatDate(dateString) {
    // -> 18TH MAY, 2023
    return moment(dateString).format(DATE_FORMAT_DISPLAY);
}

/**
 * Downloads a CSV file from the given URL.
 * @param {string} downloadUrl - The direct URL to the CSV file.
 * @param {string} [filename="data.csv"] - The name for the downloaded file.
 */
export function downloadCSV(downloadUrl, filename = 'data.csv') {
    if (!downloadUrl) {
        alert('Download URL not found');
        return;
    }
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

const handleDownloadParcelsCSV = async () => {
    try {
        const params = {
            page: currentPage,
            limit: pageSize,
            search: debouncedSearch,
            status: status[selectedParcelsStatus]?.key,
        };
        const response = await exportParcelsCSV(params).unwrap();
        console.log('response', response);
        // response.downloadUrl should be a direct URL to the CSV file
        if (response.data.downloadUrl) {
            const link = document.createElement('a');
            link.href = response.data.downloadUrl;
            link.setAttribute('download', 'users.csv');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } else {
            alert('Download URL not found in response');
        }
    } catch (error) {
        alert('Failed to download parcels CSV');
    }
};


export const formatAddressToString = (addr) => {
    if (!addr) return '';
    const parts = [
        addr.addressLine1,
        addr.addressLine2,
        addr.zipcode,
        addr.city,
        addr.state,
        addr.country,
    ].filter(Boolean);
    return parts.join(', ');
}