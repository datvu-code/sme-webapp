import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleUpdateCollection = async (input, onError) => {
    try {
        const mutation = `mutation UpdateCollection($input: UpdateCollectionInput!) {
  updateCollection(input: $input) {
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
}`;

        const variables = {
            input,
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
            const errorMessage = res.data.errors[0]?.message || 'Cập nhật collection thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const collection = res.data?.data?.updateCollection;

        if (collection) {
            return collection;
        }

        const errorMessage = 'Cập nhật collection thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Cập nhật collection thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
