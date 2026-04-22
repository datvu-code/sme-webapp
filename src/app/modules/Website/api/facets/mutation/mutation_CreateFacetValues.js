import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleCreateFacetValues = async (input, onError) => {
    try {
        const mutation = `mutation CreateFacetValues($input: [CreateFacetValueInput!]!) {
  createFacetValues(input: $input) {
    id
    name
    code
    createdAt
    updatedAt
    languageCode
    facetId
    facet {
      id
      name
      code
    }
    translations {
      id
      languageCode
      name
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
            const errorMessage = res.data.errors[0]?.message || 'Tạo danh sách facet values thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const facetValues = res.data?.data?.createFacetValues;

        if (facetValues) {
            return facetValues;
        }

        const errorMessage = 'Tạo danh sách facet values thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Tạo danh sách facet values thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
