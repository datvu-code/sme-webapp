import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleCloneCollection = async (id, onError) => {
    try {
        const mutation = `mutation CloneCollection($id: ID!) {
  cloneCollection(id: $id) {
    success
    message
    collection {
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
      parentId
      productVariants {
        totalItems
      }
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
        parentId
      }
      customFields
    }
  }
}`;

        const variables = {
            id,
        };

        const res = await axios.post(
            TEMP_END_POINT,
            {
                query: mutation,
                variables,
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );

        if (res.data.errors) {
            const errorMessage = res.data.errors[0]?.message || 'Nhân bản collection thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const result = res.data?.data?.cloneCollection;

        if (result) {
            return result;
        }

        const errorMessage = 'Nhân bản collection thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Nhân bản collection thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
