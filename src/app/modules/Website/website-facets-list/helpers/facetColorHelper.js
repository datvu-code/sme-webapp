/**
 * Helper functions for managing facet tag colors
 */

export const TAG_COLORS = ['#7A7574', '#10893E', '#4A5459', '#486860', '#2D7D9A', '#018574', '#7A7574'];

/**
 * Get color for a facet based on its ID
 * @param {number} itemId - The ID of the facet item
 * @returns {string} Color hex code
 */
export const getFacetColor = (itemId) => {
    return TAG_COLORS[itemId % TAG_COLORS.length];
};
