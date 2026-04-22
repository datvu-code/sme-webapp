import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleDeleteCollection = async (id, onError) => {
    try {
        const mutation = `mutation DeleteCollection($id: ID!) {
  deleteCollection(id: $id) {
    result
    message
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
            const errorMessage = res.data.errors[0]?.message || 'Xóa collection thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const deletionResponse = res.data?.data?.deleteCollection;

        if (deletionResponse) {
            return deletionResponse;
        }

        const errorMessage = 'Xóa collection thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Xóa collection thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
