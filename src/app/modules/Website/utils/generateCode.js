/**
 * Generate code from name/title
 * Rules:
 * - Convert to lowercase
 * - Remove all Vietnamese accents/diacritics
 * - Replace spaces with "-"
 * - Remove all special characters except: dot (.), dash (-), underscore (_)
 * - If allowed special characters (., -, _) are consecutive and not at the end, keep only the first one
 * - Remove allowed special characters at the end
 */
export const generateCodeFromName = (name) => {
    if (!name || typeof name !== 'string') {
        return '';
    }

    // Trim spaces at start and end
    let result = name.trim();

    // Convert to lowercase
    result = result.toLowerCase();

    // Remove Vietnamese accents/diacritics
    result = result.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove combining diacritical marks
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'd');

    // Replace spaces with "-"
    result = result.replace(/\s+/g, '-');

    // Remove all special characters except dot (.), dash (-), underscore (_)
    // Keep only alphanumeric characters and the three allowed special characters
    result = result.replace(/[^a-z0-9.\-_]/g, '');

    // Handle consecutive allowed special characters (., -, _)
    // Process the string to handle consecutive special chars correctly
    let processedResult = '';
    let i = 0;
    const originalLength = result.length;

    while (i < originalLength) {
        if (/[.\-_]/.test(result[i])) {
            // Found a special character, collect all consecutive ones
            const startIndex = i;
            let specialChars = '';

            while (i < originalLength && /[.\-_]/.test(result[i])) {
                specialChars += result[i];
                i++;
            }

            // Check if this group is at the end
            const isAtEnd = i === originalLength;

            if (isAtEnd) {
                // At the end, skip all (don't add to result)
                break;
            } else {
                // Not at the end, keep only the first character
                processedResult += specialChars[0];
            }
        } else {
            // Regular character, add it
            processedResult += result[i];
            i++;
        }
    }

    result = processedResult;

    // Remove allowed special characters at the start
    result = result.replace(/^[.\-_]+/g, '');

    // Remove multiple consecutive dashes (in case spaces were converted to dashes)
    result = result.replace(/-+/g, '-');

    // Remove dashes at start and end again (in case there were spaces that became dashes)
    result = result.replace(/^-+|-+$/g, '');

    return result;
};
