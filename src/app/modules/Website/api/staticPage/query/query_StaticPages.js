import axios from 'axios';
import { TEMP_END_POINT, DEFAULT_THEME_ID } from '../../const';

export const handleGetStaticPages = async (options, onError) => {
    try {
        const query = `query GetStaticPages($options: StaticPageListOptions!) {
  staticPages(options: $options) {
    items {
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
    totalItems
  }
}`;

        const variables = {
            options: {
                themeId: options?.themeId || DEFAULT_THEME_ID,
                ...(options || {}),
            },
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
            const errorMessage = res.data.errors[0]?.message || 'Lấy danh sách static pages thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const staticPages = res.data?.data?.staticPages;

        if (staticPages) {
            return staticPages;
        }

        const errorMessage = 'Lấy danh sách static pages thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Lấy danh sách static pages thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
