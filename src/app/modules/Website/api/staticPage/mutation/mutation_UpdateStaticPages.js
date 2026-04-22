import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleUpdateStaticPage = async (input, onError) => {
    try {
        const mutation = `mutation UpdateStaticPage($input: UpdateStaticPageInput!) {
  updateStaticPage(input: $input) {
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
    content {
      title
      htmlBody
      showTitle
    }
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
            const errorMessage = res.data.errors[0]?.message || 'Cập nhật static page thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const staticPage = res.data?.data?.updateStaticPage;

        if (staticPage) {
            return staticPage;
        }

        const errorMessage = 'Cập nhật static page thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Cập nhật static page thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
