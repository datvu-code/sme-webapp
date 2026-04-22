import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleUpdateFacetValues = async (input, onError) => {
    try {
        const mutation = `mutation UpdateFacetValues($input: [UpdateFacetValueInput!]!) {
  updateFacetValues(input: $input) {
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
            const errorMessage = res.data.errors[0]?.message || 'Cập nhật danh sách facet values thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const facetValues = res.data?.data?.updateFacetValues;

        if (facetValues) {
            return facetValues;
        }

        const errorMessage = 'Cập nhật danh sách facet values thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Cập nhật danh sách facet values thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
