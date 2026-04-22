import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleCreateStaticPage = async (input, onError) => {
    try {
        const mutation = `mutation CreateStaticPage($input: CreateStaticPageInput!) {
  createStaticPage(input: $input) {
    id
    createdAt
    updatedAt
    pageId
    name
    pageType
    path
    isActive
    isVisibleInMenu
    menuOrder
    seoMetadata
    layoutConfig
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
            const errorMessage = res.data.errors[0]?.message || 'Tạo static page thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const staticPage = res.data?.data?.createStaticPage;

        if (staticPage) {
            return staticPage;
        }

        const errorMessage = 'Tạo static page thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Tạo static page thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
