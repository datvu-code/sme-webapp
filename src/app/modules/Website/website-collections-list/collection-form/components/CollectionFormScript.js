import { useMemo } from "react";
import { useIntl } from "react-intl";

export const COLLECTION_FORM_SCRIPT = {
  name: "name",
  slug: "slug",
  description: "description",
  collectionType: "collectionType",
  isPrivate: "isPrivate",
  productIds: "productIds",
  assetIds: "assetIds",
  featuredAssetId: "featuredAssetId",
  bannerAssets: "bannerAssets", // [{ id, url }] for display; synced with assetIds
  seoTitle: "seoTitle",
  seoDescription: "seoDescription",
  bannerAlt: "bannerAlt",
  /** Chỉ khi collectionType === 'AUTOMATIC': { combineWith: 'AND'|'OR', conditions: ConditionItem[] } */
  automaticConditions: "automaticConditions",
};

export class TemplateField {
  constructor(args) {
    this.required = !!args?.required ? args.required : false;
    this.disable = !!args?.disable ? args.disable : false;
    this.checkDisable = !!args?.checkDisable ? args.checkDisable : null;
    this.label = args?.label || "";
    this.placeholder = args?.placeholder || "";
    this.name = args?.name || "";
    this.minValue = args?.minValue || null;
    this.maxValue = args?.maxValue || null;
  }

  setName(name) {
    this.name = name;
  }
}

export const useCollectionFormScript = () => {
  const { formatMessage } = useIntl();
  const scripts = useMemo(
    () => ({
      [COLLECTION_FORM_SCRIPT.name]: new TemplateField({
        name: COLLECTION_FORM_SCRIPT.name,
        label: formatMessage({ defaultMessage: "Tên collection" }),
        placeholder: formatMessage({ defaultMessage: "Nhập tên collection" }),
        required: true,
      }),
      [COLLECTION_FORM_SCRIPT.slug]: new TemplateField({
        name: COLLECTION_FORM_SCRIPT.slug,
        label: formatMessage({ defaultMessage: "Slug" }),
        placeholder: formatMessage({ defaultMessage: "slug-collection" }),
        required: true,
      }),
      [COLLECTION_FORM_SCRIPT.description]: new TemplateField({
        name: COLLECTION_FORM_SCRIPT.description,
        label: formatMessage({ defaultMessage: "Mô tả" }),
        placeholder: formatMessage({ defaultMessage: "Nhập mô tả collection" }),
      }),
      [COLLECTION_FORM_SCRIPT.collectionType]: new TemplateField({
        name: COLLECTION_FORM_SCRIPT.collectionType,
        label: formatMessage({ defaultMessage: "Loại danh mục" }),
      }),
      [COLLECTION_FORM_SCRIPT.isPrivate]: new TemplateField({
        name: COLLECTION_FORM_SCRIPT.isPrivate,
        label: formatMessage({ defaultMessage: "Trạng thái" }),
      }),
      [COLLECTION_FORM_SCRIPT.productIds]: new TemplateField({
        name: COLLECTION_FORM_SCRIPT.productIds,
        label: formatMessage({ defaultMessage: "Sản phẩm" }),
      }),
      [COLLECTION_FORM_SCRIPT.seoTitle]: new TemplateField({
        name: COLLECTION_FORM_SCRIPT.seoTitle,
        label: formatMessage({ defaultMessage: "Tiêu đề trang" }),
        placeholder: formatMessage({ defaultMessage: "Nhập tiêu đề trang" }),
      }),
      [COLLECTION_FORM_SCRIPT.seoDescription]: new TemplateField({
        name: COLLECTION_FORM_SCRIPT.seoDescription,
        label: formatMessage({ defaultMessage: "Mô tả Meta" }),
        placeholder: formatMessage({ defaultMessage: "Nhập mô tả Meta" }),
      }),
      [COLLECTION_FORM_SCRIPT.bannerAlt]: new TemplateField({
        name: COLLECTION_FORM_SCRIPT.bannerAlt,
        label: formatMessage({ defaultMessage: "Banner Alt Text" }),
        placeholder: formatMessage({ defaultMessage: "Nhập alt text cho banner" }),
      }),
    }),
    [formatMessage]
  );
  return scripts;
};
