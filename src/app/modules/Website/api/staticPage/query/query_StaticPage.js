import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleGetStaticPage = async (id, onError) => {
    try {
        const query = `query GetStaticPage($id: ID!) {
  staticPage(id: $id) {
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
            id,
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
            const errorMessage = res.data.errors[0]?.message || 'Lấy thông tin static page thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const staticPage = res.data?.data?.staticPage;

        if (staticPage) {
            return staticPage;
        }

        const errorMessage = 'Lấy thông tin static page thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Lấy thông tin static page thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
