import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleGetCollections = async (options, onError) => {
    try {
        const query = `query GetCollections($options: CollectionListOptions) {
  collections(options: $options) {
    items {
      id
      name
      slug
      isPrivate
      createdAt
      updatedAt
      languageCode
      position
      description
      collectionType
      productVariants{
        totalItems
      }
      
      # Hierarchical structure
      parentId
      parent {
        id
        name
        slug
      }
      children {
        id
        name
        slug
        isPrivate
        createdAt
        updatedAt
        parentId
        position
        description
        productVariants{
              totalItems
        }
        # Nested children nếu cần (depth 2)
        children {
          id
          name
          slug
          isPrivate
          parentId
          productVariants{
              totalItems
          }
        }
      }
      
      # Asset
      featuredAsset {
        id
        name
        preview
        source
        width
        height
        mimeType
        fileSize
        type
        createdAt
        updatedAt
      }
      assets {
        id
        name
        preview
        source
        width
        height
        mimeType
        fileSize
        type
      }
      
      # Breadcrumbs
      breadcrumbs {
        id
        name
        slug
      }
      
      # Filter Facet Values
      filterFacetValues {
        id
        name
        code
        facetId
        facet {
          id
          name
          code
        }
      }
      
      customFields
    }
    totalItems
  }
}`;

        const variables = {
            options: options || {},
        };

        const res = await axios.post(
            TEMP_END_POINT,
            {
                query,
                variables,
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );

        if (res.data.errors) {
            const errorMessage = res.data.errors[0]?.message || 'Lấy danh sách collections thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const collections = res.data?.data?.collections;

        if (collections) {
            return collections;
        }

        const errorMessage = 'Lấy danh sách collections thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Lấy danh sách collections thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
