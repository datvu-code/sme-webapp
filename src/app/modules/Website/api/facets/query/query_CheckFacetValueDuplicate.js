import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleCheckFacetValueDuplicate = async (facetId, code, excludeId = null, onError) => {
    try {
        const query = `query CheckFacetValueDuplicate($facetId: ID!, $code: String!, $excludeId: ID) {
  checkFacetValueDuplicate(facetId: $facetId, code: $code, excludeId: $excludeId) {
    isDuplicate
    existingFacetValue {
      id
      createdAt
      updatedAt
      languageCode
      facetId
      name
      code
    }
    message
  }
}`;

        const variables = {
            facetId,
            code,
        };

        if (excludeId) {
            variables.excludeId = excludeId;
        }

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
            const errorMessage = res.data.errors[0]?.message || 'Kiểm tra trùng giá trị facet thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const result = res.data?.data?.checkFacetValueDuplicate;

        if (result) {
            return result;
        }

        const errorMessage = 'Kiểm tra trùng giá trị facet thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Kiểm tra trùng giá trị facet thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
