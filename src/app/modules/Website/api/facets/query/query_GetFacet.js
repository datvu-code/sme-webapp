import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleGetFacet = async (id, valueListOptions, onError) => {
    try {
        const query = `query GetFacet($id: ID!, $valueListOptions: FacetValueListOptions) {
  facet(id: $id) {
    id
    name
    code
    isPrivate
    createdAt
    updatedAt
    languageCode
    values {
      id
      name
      code
      createdAt
      updatedAt
      languageCode
    }
    valueList(options: $valueListOptions) {
      items {
        id
        name
        code
        createdAt
        updatedAt
        languageCode
        facetId
      }
      totalItems
    }
    translations {
      id
      languageCode
      name
    }
    customFields
  }
}`;

        const variables = {
            id,
        };

        if (valueListOptions) {
            variables.valueListOptions = valueListOptions;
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
            const errorMessage = res.data.errors[0]?.message || 'Lấy thông tin facet thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const facet = res.data?.data?.facet;

        if (facet) {
            return facet;
        }

        const errorMessage = 'Lấy thông tin facet thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Lấy thông tin facet thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
