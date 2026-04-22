import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleCreateFacetWithValues = async (input, onError) => {
    try {
        const mutation = `mutation CreateFacetWithValues($input: CreateFacetWithValuesInput!) {
  createFacetWithValues(input: $input) {
    facet {
      id
      name
      code
      isPrivate
      createdAt
      updatedAt
      languageCode
      translations {
        id
        languageCode
        name
      }
      customFields
    }
    facetValues {
      id
      name
      code
      createdAt
      updatedAt
      languageCode
      facetId
      translations {
        id
        languageCode
        name
      }
      customFields
    }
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
            const errorMessage = res.data.errors[0]?.message || 'Tạo facet với values thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const result = res.data?.data?.createFacetWithValues;

        if (result) {
            return result;
        }

        const errorMessage = 'Tạo facet với values thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Tạo facet với values thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
