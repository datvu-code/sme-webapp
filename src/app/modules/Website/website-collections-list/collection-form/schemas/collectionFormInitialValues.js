import { COLLECTION_FORM_SCRIPT } from '../components/CollectionFormScript';

const generateConditionId = () => `cond-${Date.now()}-${Math.random().toString(36).slice(2)}`;

function parseAutomaticConditions(filterConditions) {
  if (!filterConditions || !filterConditions.conditions || !Array.isArray(filterConditions.conditions)) {
    return { combineWith: 'AND', conditions: [{ id: generateConditionId() }] };
  }
  return {
    combineWith: filterConditions.combineWith === 'OR' ? 'OR' : 'AND',
    conditions: filterConditions.conditions.map((c) => ({
      id: c.id || generateConditionId(),
      facetCode: c.facetCode || '',
      operator: c.operator === 'NOT_CONTAINS' ? 'NOT_CONTAINS' : 'CONTAINS',
      facetValueIds: Array.isArray(c.facetValueIds) ? c.facetValueIds : [],
    })),
  };
}

export const mapApiToFormValues = (apiData) => {
  if (!apiData) {
    return getDefaultInitialValues();
  }

  // Parse customFields
  let customFields = {};
  if (apiData.customFields) {
    if (typeof apiData.customFields === 'string') {
      try {
        customFields = JSON.parse(apiData.customFields);
      } catch (e) {
        customFields = {};
      }
    } else {
      customFields = apiData.customFields;
    }
  }

  // Extract productIds từ API (để query riêng)
  // Tạm thời return empty array
  const productIds = [];

  const assets = apiData.assets || [];
  const bannerAssets = assets.map((a) => ({
    id: a.id,
    url: a.preview || a.source || a.url || '',
  }));

  return {
    [COLLECTION_FORM_SCRIPT.name]: apiData.name || '',
    [COLLECTION_FORM_SCRIPT.slug]: apiData.slug || '',
    [COLLECTION_FORM_SCRIPT.description]: apiData.description || '',
    [COLLECTION_FORM_SCRIPT.collectionType]: apiData.collectionType || 'MANUAL',
    [COLLECTION_FORM_SCRIPT.isPrivate]: apiData.isPrivate || false,
    [COLLECTION_FORM_SCRIPT.productIds]: productIds,
    [COLLECTION_FORM_SCRIPT.assetIds]: assets.map((a) => a.id),
    [COLLECTION_FORM_SCRIPT.featuredAssetId]: apiData.featuredAsset?.id || '',
    [COLLECTION_FORM_SCRIPT.bannerAssets]: bannerAssets,
    [COLLECTION_FORM_SCRIPT.seoTitle]: customFields.seoTitle || '',
    [COLLECTION_FORM_SCRIPT.seoDescription]: customFields.seoDescription || '',
    [COLLECTION_FORM_SCRIPT.bannerAlt]: customFields.bannerAlt || '',
    [COLLECTION_FORM_SCRIPT.automaticConditions]: parseAutomaticConditions(customFields.filterConditions),
  };
};

/**
 * Get default initial values for create mode
 */
export const getDefaultInitialValues = () => {
  return {
    [COLLECTION_FORM_SCRIPT.name]: '',
    [COLLECTION_FORM_SCRIPT.slug]: '',
    [COLLECTION_FORM_SCRIPT.description]: '',
    [COLLECTION_FORM_SCRIPT.collectionType]: 'MANUAL',
    [COLLECTION_FORM_SCRIPT.isPrivate]: false,
    [COLLECTION_FORM_SCRIPT.productIds]: [],
    [COLLECTION_FORM_SCRIPT.assetIds]: [],
    [COLLECTION_FORM_SCRIPT.featuredAssetId]: '',
    [COLLECTION_FORM_SCRIPT.bannerAssets]: [],
    [COLLECTION_FORM_SCRIPT.seoTitle]: '',
    [COLLECTION_FORM_SCRIPT.seoDescription]: '',
    [COLLECTION_FORM_SCRIPT.bannerAlt]: '',
    [COLLECTION_FORM_SCRIPT.automaticConditions]: {
      combineWith: 'AND',
      conditions: [{ id: generateConditionId() }],
    },
  };
};
