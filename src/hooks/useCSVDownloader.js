import { useState } from 'react';
import { errorNotification, successNotification } from '../components/Modals/notifications';

export const useCSVDownloader = ({ fetchExport, successMessage = 'Download successful', errorMessage = 'Failed to export data' }) => {
    const [isDownloading, setIsDownloading] = useState(false);

    const downloadCSV = async () => {
        setIsDownloading(true);
        try {
            const rawRes = await fetchExport().unwrap?.() ?? fetchExport(); // support plain or RTK query calls
            const res = rawRes?.data || rawRes || {};
            const url = res?.downloadUrl;
            const filename = res?.filename || 'data.csv';
            if (url) {
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', filename);
                document.body.appendChild(link);
                link.click();
                link.remove();
                successNotification(successMessage);
            } else {
                errorNotification(errorMessage);
            }
        } catch (err) {
            errorNotification(
                err?.data?.message || err?.message || 'An error occurred while downloading.'
            );
        } finally {
            setIsDownloading(false);
        }
    };

    return { downloadCSV, isDownloading };
};
