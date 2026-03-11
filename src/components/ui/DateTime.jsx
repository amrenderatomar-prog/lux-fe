

    function formatDateTime(dateString) {
  if (!dateString) return '31 Mar, 02:00 PM hrs'; // fallback if no date

  const date = new Date(dateString);

  const formatted = date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true, // ✅ 12-hour format with AM/PM
  });

  return formatted.replace(',', '').replace('am', 'AM').replace('pm', 'PM');
}
export default formatDateTime;