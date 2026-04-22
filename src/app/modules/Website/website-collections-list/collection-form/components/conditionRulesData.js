/**
 * Mock data cho Thuộc tính sản phẩm (Facet) và giá trị.
 * BE chưa định nghĩa API facets → dùng tạm; sau có thể thay bằng useFacets().
 */
export const MOCK_FACETS = [
  {
    code: 'brand',
    name: 'Thương hiệu',
    values: [
      { id: 'brand-nike', name: 'Nike' },
      { id: 'brand-adidas', name: 'Adidas' },
      { id: 'brand-puma', name: 'Puma' },
    ],
  },
  {
    code: 'category',
    name: 'Danh mục',
    values: [
      { id: 'cat-ao', name: 'Áo' },
      { id: 'cat-quan', name: 'Quần' },
      { id: 'cat-giay', name: 'Giày' },
    ],
  },
  {
    code: 'attribute',
    name: 'Thuộc tính',
    values: [
      { id: 'attr-size-m', name: 'Size M' },
      { id: 'attr-size-l', name: 'Size L' },
      { id: 'attr-color-red', name: 'Màu đỏ' },
    ],
  },
  {
    code: 'tag',
    name: 'Tag',
    values: [
      { id: 'tag-sale', name: 'Sale' },
      { id: 'tag-new', name: 'Mới' },
      { id: 'tag-hot', name: 'Hot' },
    ],
  },
];

export const OPERATOR_OPTIONS = [
  { value: 'CONTAINS', labelKey: 'chứa' },
  { value: 'NOT_CONTAINS', labelKey: 'không chứa' },
];
