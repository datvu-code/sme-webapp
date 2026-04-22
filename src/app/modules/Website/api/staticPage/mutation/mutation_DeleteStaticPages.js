import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleDeleteStaticPages = async (ids, onError) => {
    try {
        const mutation = `mutation DeleteStaticPages($ids: [ID!]!) {
  deleteStaticPages(ids: $ids) {
    deletedCount
    errors
    success
  }
}`;

        const variables = {
            ids: Array.isArray(ids) ? ids : [ids],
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
            const errorMessage = res.data.errors[0]?.message || 'Xóa static pages thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const deletionResponse = res.data?.data?.deleteStaticPages;

        if (deletionResponse) {
            return deletionResponse;
        }

        const errorMessage = 'Xóa static pages thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Xóa static pages thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
