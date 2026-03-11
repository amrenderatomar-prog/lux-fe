import moment from 'moment';

const daysLeft = (start, end, current = new Date()) => {
    const startDate = moment(start);
    const endDate = moment(end);
    const currentDate = moment(current);

    // Days already used
    const totalDays = Math.floor(endDate.diff(startDate, 'days'));
    const usedDays = Math.floor(currentDate.diff(startDate, 'days'));
    const remainingDays = totalDays - usedDays;

    const percentageLeft = totalDays > 0 ? (remainingDays / totalDays) * 100 : 0;

    return {
        totalDays,
        usedDays,
        remainingDays,

        percentageLeft: Math.max(0, Math.round(percentageLeft * 100) / 100), // Round to 2 decimal places and ensure non-negative
    };
};

export default daysLeft;
