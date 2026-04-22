import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleDeleteFacetValues = async (ids, force, onError) => {
    try {
        const mutation = `mutation DeleteFacetValues($ids: [ID!]!, $force: Boolean) {
  deleteFacetValues(ids: $ids, force: $force) {
    result
    message
  }
}`;

        const variables = {
            ids,
            force: force || null,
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
            const errorMessage = res.data.errors[0]?.message || 'Xóa danh sách facet values thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const deletionResponses = res.data?.data?.deleteFacetValues;

        if (deletionResponses) {
            return deletionResponses;
        }

        const errorMessage = 'Xóa danh sách facet values thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Xóa danh sách facet values thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
