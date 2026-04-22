import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleGetFacets = async (options, onError) => {
    try {
        const query = `query GetFacets($options: FacetListOptions) {
  facets(options: $options) {
    items {
      id
      name
      code
      isPrivate
      values {
        id
        name
        code
      }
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
            const errorMessage = res.data.errors[0]?.message || 'Lấy danh sách facets thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const facets = res.data?.data?.facets;

        if (facets) {
            return facets;
        }

        const errorMessage = 'Lấy danh sách facets thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Lấy danh sách facets thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
