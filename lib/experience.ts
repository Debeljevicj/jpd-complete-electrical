/** Justin started in the trade in mid-April 2019, so each 15 April adds a year. */
const START = { year: 2019, month: 3, day: 15 };

export function yearsExperience(now: Date = new Date()): number {
    const reached = now.getMonth() > START.month || (now.getMonth() === START.month && now.getDate() >= START.day);
    return now.getFullYear() - START.year - (reached ? 0 : 1);
}
