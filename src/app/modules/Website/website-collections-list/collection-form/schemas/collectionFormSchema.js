import * as Yup from "yup";
import { COLLECTION_FORM_SCRIPT } from '../components/CollectionFormScript';

/**
 * Yup validation schema cho Collection Form
 * Tạo schema một lần để tránh recreate mỗi lần render
 */
const CollectionFormSchemaObject = {
  [COLLECTION_FORM_SCRIPT.name]: Yup.string()
    .required('Tên collection bắt buộc')
    .min(1, 'Tên collection bắt buộc'),
  
  [COLLECTION_FORM_SCRIPT.slug]: Yup.string()
    .required('Slug bắt buộc')
    .min(1, 'Slug bắt buộc')
    .matches(/^[a-z0-9-]+$/, 'Slug phải là lowercase, kebab-case (chỉ chứa chữ thường, số và dấu gạch ngang)'),
  
  [COLLECTION_FORM_SCRIPT.description]: Yup.string()
    .optional()
    .nullable(),
  
  [COLLECTION_FORM_SCRIPT.collectionType]: Yup.string()
    .oneOf(['MANUAL', 'AUTOMATIC'], 'Loại danh mục không hợp lệ')
    .required('Loại danh mục bắt buộc'),
  
  [COLLECTION_FORM_SCRIPT.isPrivate]: Yup.boolean()
    .required(),
  
  [COLLECTION_FORM_SCRIPT.productIds]: Yup.array()
    .of(Yup.string())
    .when([COLLECTION_FORM_SCRIPT.collectionType], {
      is: (collectionType) => collectionType === 'MANUAL',
      then: (schema) => schema.min(1, 'Collection thủ công phải có ít nhất 1 sản phẩm'),
      otherwise: (schema) => schema.optional().nullable(),
    }),
  
  [COLLECTION_FORM_SCRIPT.assetIds]: Yup.array()
    .of(Yup.string())
    .optional()
    .nullable(),
  
  [COLLECTION_FORM_SCRIPT.featuredAssetId]: Yup.string()
    .optional()
    .nullable(),
  
  [COLLECTION_FORM_SCRIPT.seoTitle]: Yup.string()
    .optional()
    .nullable(),
  
  [COLLECTION_FORM_SCRIPT.seoDescription]: Yup.string()
    .optional()
    .nullable(),
  
  [COLLECTION_FORM_SCRIPT.bannerAlt]: Yup.string()
    .optional()
    .nullable(),

  [COLLECTION_FORM_SCRIPT.automaticConditions]: Yup.object()
    .shape({
      combineWith: Yup.string().oneOf(['AND', 'OR']).required(),
      conditions: Yup.array()
        .of(
          Yup.object().shape({
            id: Yup.string().required(),
            facetCode: Yup.string().optional().nullable(),
            operator: Yup.string().oneOf(['CONTAINS', 'NOT_CONTAINS']).optional().nullable(),
            facetValueIds: Yup.array().of(Yup.string()).optional().nullable(),
          })
        )
        .when([COLLECTION_FORM_SCRIPT.collectionType], {
          is: (collectionType) => collectionType === 'AUTOMATIC',
          then: (schema) =>
            schema
              .min(1, 'Collection tự động phải có ít nhất 1 điều kiện')
              .test(
                'noDuplicateConditions',
                'Không được chọn trùng điều kiện (cùng thuộc tính và cùng giá trị).',
                (conditions) => {
                  if (!Array.isArray(conditions) || conditions.length === 0) return true;
                  const seen = new Set();
                  for (let i = 0; i < conditions.length; i++) {
                    const c = conditions[i];
                    const code = c?.facetCode;
                    const valueId = c?.facetValueIds?.[0];
                    if (!code || !valueId) continue;
                    const key = `${code}|${valueId}`;
                    if (seen.has(key)) return false;
                    seen.add(key);
                  }
                  return true;
                }
              ),
          otherwise: (schema) => schema.optional().nullable(),
        }),
    })
    .when([COLLECTION_FORM_SCRIPT.collectionType], {
      is: (collectionType) => collectionType === 'AUTOMATIC',
      then: (schema) => schema.required(),
      otherwise: (schema) => schema.optional().nullable(),
    }),
};

export const validationCollectionFormSchema = Yup.object().shape(CollectionFormSchemaObject);
