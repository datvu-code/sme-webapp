import axios from 'axios';
import { TEMP_END_POINT } from '../../const';

export const handleCreateFacet = async (input, onError) => {
    try {
        const mutation = `mutation CreateFacet($input: CreateFacetInput!) {
  createFacet(input: $input) {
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
      facetId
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
            const errorMessage = res.data.errors[0]?.message || 'Tạo facet thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const facet = res.data?.data?.createFacet;

        if (facet) {
            return facet;
        }

        const errorMessage = 'Tạo facet thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.message ||
            'Tạo facet thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
