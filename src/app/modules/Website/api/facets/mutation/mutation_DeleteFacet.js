import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleDeleteFacet = async (id, force, onError) => {
    try {
        const mutation = `mutation DeleteFacet($id: ID!, $force: Boolean) {
  deleteFacet(id: $id, force: $force) {
    result
    message
  }
}`;

        const variables = {
            id,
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
            const errorMessage = res.data.errors[0]?.message || 'Xóa facet thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const deletionResponse = res.data?.data?.deleteFacet;

        if (deletionResponse) {
            return deletionResponse;
        }

        const errorMessage = 'Xóa facet thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Xóa facet thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
