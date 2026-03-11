import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import moment from 'moment';

// Utility for merging Tailwind classes
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** Static labels for your top‑level routes */
export const labelMapping = {
  '/admin/dashboard': 'Dashboard',
  '/admin/parcel-management': 'Parcel Management',
  '/admin/finance-payments': 'Finance & Payments',
  '/admin/shipment-tracking': 'Shipment Tracking',
  '/admin/discounts': 'Discount & Code Management',
  '/admin/shipping-rates': 'Shipping Rate Management',

  '/admin/user-management': 'User Management',   // ← ensure this is here

  '/user/dashboard': 'Dashboard',
  '/user/addresses': 'Addresses',
  '/user/my-parcels': 'My Parcels',
  '/user/notifications': 'Notification',
  '/user/shipping-calculator': 'Shipping Calculator',
  '/user/explore-stores': 'Explore Stores',
  '/user/prohibited-items': 'Prohibited Items',
  '/user/invoices-and-payments': 'Invoices & Payments',
  '/user/profile': 'Profile',
};

/** Only the two admin‐user‐mgmt breadcrumbs */
export const breadcrumbMap = {
  '/admin/user-management': 'User Management',
  '/admin/user-management/userDetails/:id': 'User Profile',
};

/**
 * Returns an array of { path, label } crumbs for the current URL.
 * 1) exact matches in breadcrumbMap
 * 2) dynamic matches (/:id) in breadcrumbMap
 * 3) fallback to labelMapping
 */
export function getBreadcrumbs(path) {
  // split into segments, skipping empty
  const parts = path.split('/').filter(Boolean);
  let fullPath = '';
  const crumbs = [];

  for (let i = 0; i < parts.length; i++) {
    fullPath += '/' + parts[i];

    // 1) static exact from breadcrumbMap
    if (breadcrumbMap[fullPath]) {
      crumbs.push({ path: fullPath, label: breadcrumbMap[fullPath] });
      continue;
    }

    // 2) dynamic match (e.g. '/userDetails/:id')
    const dynKey = Object.keys(breadcrumbMap).find((key) => {
      const keyParts = key.split('/').filter(Boolean);
      if (keyParts.length !== i + 1) return false;
      return keyParts.every((kp, idx) =>
        kp.startsWith(':') ? true : kp === parts[idx]
      );
    });
    if (dynKey) {
      crumbs.push({ path: fullPath, label: breadcrumbMap[dynKey] });
      continue;
    }

    // 3) fallback to top‑level labelMapping
    if (labelMapping[fullPath]) {
      crumbs.push({ path: fullPath, label: labelMapping[fullPath] });
    }
  }

  return crumbs;
}

/** Copy text to clipboard */
export const copyToClipboard = (text) => {
  navigator.clipboard.writeText(text);
};

/** Date-range helper (unchanged) */
export function getMomentDateRange(startDate, endDate) {
  const start = moment(startDate);
  const end = moment(endDate);
  const today = moment();
  const totalDays = end.diff(start, 'days');
  const usedDays = today.diff(start, 'days');
  const remainingDays = end.diff(today, 'days');
  const clampedUsedDays = Math.min(Math.max(usedDays, 0), totalDays);
  const percent = totalDays > 0 ? (clampedUsedDays / totalDays) * 100 : 0;
  return { start, end, totalDays, usedDays, remainingDays, percent };
}
