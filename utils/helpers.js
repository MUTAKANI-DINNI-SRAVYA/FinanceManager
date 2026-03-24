/**
 * Helper to format numbers as currency strings
 * @param {number} amount 
 * @param {string} symbol 
 * @returns {string}
 */
exports.formatCurrency = (amount, symbol = '₹') => {
    return `${symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * Capitalize first letter of a string
 */
exports.capitalize = (str) => {
    if (typeof str !== 'string') return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
};
