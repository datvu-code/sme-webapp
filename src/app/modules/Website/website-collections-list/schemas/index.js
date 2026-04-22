import * as Yup from 'yup';
import { COLLECTION_SCRIPT, COLLECTION_TYPE } from '../constants/collectionConstants';

// Constants
export const MAX_CHAR_NAME = 255;
export const MAX_CHAR_SLUG = 255;

/**
 * Transform API data to Form initial values
 */
export const map_api_data_to_initial_values = (apiData) => {
  if (!apiData) {
    return undefined;
  }

  return {
    [COLLECTION_SCRIPT.id]: apiData.id || '',
    [COLLECTION_SCRIPT.name]: apiData.name || '',
    [COLLECTION_SCRIPT.slug]: apiData.slug || '',
    [COLLECTION_SCRIPT.type]: apiData.type || COLLECTION_TYPE.MANUAL,
    [COLLECTION_SCRIPT.isPrivate]: apiData.isPrivate || false,
    [COLLECTION_SCRIPT.productCount]: apiData.productCount || 0,
    [COLLECTION_SCRIPT.parentId]: apiData.parentId || null,
    [COLLECTION_SCRIPT.featuredAsset]: apiData.featuredAsset || null,
    [COLLECTION_SCRIPT.children]: apiData.children || [],
    [COLLECTION_SCRIPT.customFields]: apiData.customFields || {},
    [COLLECTION_SCRIPT.createdAt]: apiData.createdAt || '',
    [COLLECTION_SCRIPT.updatedAt]: apiData.updatedAt || '',
  };
};

/**
 * Parse customFields để lấy type, productCount, facetConditions
 * customFields có thể là object hoặc JSON string
 */
const parseCustomFields = (customFields) => {
  if (!customFields) {
    return {
      type: null,
      productCount: 0,
      facetConditions: [],
    };
  }

  let parsed;
  if (typeof customFields === 'string') {
    try {
      parsed = JSON.parse(customFields);
    } catch (e) {
      parsed = {};
    }
  } else {
    parsed = customFields;
  }

  return {
    type: parsed.type || null,
    productCount: parsed.productCount || 0,
    facetConditions: parsed.facetConditions || [],
  };
};

const transformAsset = (asset) => {
  if (!asset) return null;
  
  return {
    ...asset,
    __typename: 'Asset',
    type: asset.type || 'IMAGE',
    focalPoint: asset.focalPoint || null,
  };
};


const transformFilterFacetValues = (filterFacetValues) => {
  if (!filterFacetValues || !Array.isArray(filterFacetValues) || filterFacetValues.length === 0) {
    return [];
  }

  // Group filterFacetValues by facet.id
  const grouped = {};
  filterFacetValues.forEach(facetValue => {
    if (!facetValue.facet) return;
    
    const facetId = facetValue.facet.id;
    if (!grouped[facetId]) {
      grouped[facetId] = {
        facetId: facetId,
        facetName: facetValue.facet.name || '',
        values: []
      };
    }
    
    grouped[facetId].values.push({
      id: facetValue.id,
      name: facetValue.name || ''
    });
  });

  return Object.values(grouped);
};

export const map_collections_api_to_table_data = (apiData) => {
  if (!apiData?.items) {
    return [];
  }

  const transformItem = (item, depth = 0) => {
    const customFieldsData = parseCustomFields(item.customFields);
    
    const type = item.collectionType || 'MANUAL';

    const productCount = item.productVariants?.totalItems || 0;

    // Transform filterFacetValues từ API sang format facetConditions
    const facetConditionsFromAPI = transformFilterFacetValues(item.filterFacetValues);
    // Ưu tiên dùng filterFacetValues từ API, fallback về customFields nếu không có
    const facetConditions = facetConditionsFromAPI.length > 0 
      ? facetConditionsFromAPI 
      : (customFieldsData.facetConditions || []);

    return {
      ...item,
      type: type.toLowerCase(),
      productCount: productCount,
      parentId: item.parentId || null,
      status: item.isPrivate ? 'inactive' : 'active', // Map isPrivate to status
      facetConditions: facetConditions,
      featuredAsset: transformAsset(item.featuredAsset),
      _depth: depth,
      children: item.children ? item.children.map(child => transformItem(child, depth + 1)) : [],
      customFields: item.customFields || {},
    };
  };

  return apiData.items.map(item => transformItem(item, 0));
};
