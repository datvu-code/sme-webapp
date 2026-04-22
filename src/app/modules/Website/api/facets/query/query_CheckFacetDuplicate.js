import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleCheckFacetDuplicate = async (code, excludeId = null, onError) => {
    try {
        const query = `query CheckFacetDuplicate($code: String!, $excludeId: ID) {
  checkFacetDuplicate(code: $code, excludeId: $excludeId) {
    isDuplicate
    existingFacet {
      id
      createdAt
      updatedAt
      languageCode
      isPrivate
      name
      code
    }
    message
  }
}`;

        const variables = { code };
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
            const errorMessage = res.data.errors[0]?.message || 'Kiểm tra trùng facet thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const result = res.data?.data?.checkFacetDuplicate;

        if (result) {
            return result;
        }

        const errorMessage = 'Kiểm tra trùng facet thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage =
            error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Kiểm tra trùng facet thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};

