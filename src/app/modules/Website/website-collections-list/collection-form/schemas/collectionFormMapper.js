import { COLLECTION_FORM_SCRIPT } from '../components/CollectionFormScript';

export const mapFormToCreatePayload = (formValues) => {
  const payload = {};

  // Required fields
  if (formValues[COLLECTION_FORM_SCRIPT.name] !== undefined) {
    payload.name = formValues[COLLECTION_FORM_SCRIPT.name];
  }
  if (formValues[COLLECTION_FORM_SCRIPT.slug] !== undefined) {
    payload.slug = formValues[COLLECTION_FORM_SCRIPT.slug];
  }
  if (formValues[COLLECTION_FORM_SCRIPT.collectionType] !== undefined) {
    payload.collectionType = formValues[COLLECTION_FORM_SCRIPT.collectionType];
  }
  if (formValues[COLLECTION_FORM_SCRIPT.isPrivate] !== undefined) {
    payload.isPrivate = formValues[COLLECTION_FORM_SCRIPT.isPrivate];
  }
  if (formValues[COLLECTION_FORM_SCRIPT.productIds] !== undefined) {
    payload.productIds = formValues[COLLECTION_FORM_SCRIPT.productIds];
  }

  // Optional fields
  if (formValues[COLLECTION_FORM_SCRIPT.description] !== undefined && formValues[COLLECTION_FORM_SCRIPT.description] !== '') {
    payload.description = formValues[COLLECTION_FORM_SCRIPT.description];
  }
  if (formValues[COLLECTION_FORM_SCRIPT.assetIds] !== undefined && formValues[COLLECTION_FORM_SCRIPT.assetIds]?.length > 0) {
    payload.assetIds = formValues[COLLECTION_FORM_SCRIPT.assetIds];
  }
  if (formValues[COLLECTION_FORM_SCRIPT.featuredAssetId] !== undefined && formValues[COLLECTION_FORM_SCRIPT.featuredAssetId] !== '') {
    payload.featuredAssetId = formValues[COLLECTION_FORM_SCRIPT.featuredAssetId];
  }

  // CustomFields (SEO)
  const customFields = {};
  if (formValues[COLLECTION_FORM_SCRIPT.seoTitle] !== undefined && formValues[COLLECTION_FORM_SCRIPT.seoTitle] !== '') {
    customFields.seoTitle = formValues[COLLECTION_FORM_SCRIPT.seoTitle];
  }
  if (formValues[COLLECTION_FORM_SCRIPT.seoDescription] !== undefined && formValues[COLLECTION_FORM_SCRIPT.seoDescription] !== '') {
    customFields.seoDescription = formValues[COLLECTION_FORM_SCRIPT.seoDescription];
  }
  if (formValues[COLLECTION_FORM_SCRIPT.bannerAlt] !== undefined && formValues[COLLECTION_FORM_SCRIPT.bannerAlt] !== '') {
    customFields.bannerAlt = formValues[COLLECTION_FORM_SCRIPT.bannerAlt];
  }

  const automaticConditions = formValues[COLLECTION_FORM_SCRIPT.automaticConditions];
  if (formValues[COLLECTION_FORM_SCRIPT.collectionType] === 'AUTOMATIC' && automaticConditions?.conditions?.length) {
    customFields.filterConditions = {
      combineWith: automaticConditions.combineWith || 'AND',
      conditions: automaticConditions.conditions.map((c) => ({
        id: c.id,
        facetCode: c.facetCode || undefined,
        operator: c.operator || 'CONTAINS',
        facetValueIds: c.facetValueIds && c.facetValueIds.length ? c.facetValueIds : undefined,
      })),
    };
  }

  if (Object.keys(customFields).length > 0) {
    payload.customFields = customFields;
  }

  return payload;
};
