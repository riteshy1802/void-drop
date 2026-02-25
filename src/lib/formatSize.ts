/**
 * Converts bytes into a human-readable string up to GB.
 * @param {number} bytes - The number of bytes to format.
 * @returns {string} - Formatted size (e.g., "532 B", "1.50 MB", "1200.00 GB").
 */
export function formatSize(bytes:number) {
    const units = ['B', 'KB', 'MB', 'GB'];
    let index = 0;
    let size = bytes;

    // Loop through units, but stop once we hit GB (the last index)
    while (size >= 1024 && index < units.length - 1) {
        size /= 1024;
        index++;
    }

    // Return integer for Bytes, otherwise 2 decimal places
    if (index === 0) {
        return `${Math.floor(size)} ${units[index]}`;
    }
    
    return `${size.toFixed(2)} ${units[index]}`;
}