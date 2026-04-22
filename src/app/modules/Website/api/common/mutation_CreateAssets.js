import axios from 'axios';
import { TEMP_END_POINT } from '../const';

export const handleUploadFileToAPI = async (file, onError) => {
    try {
        const operations = {
            query: `mutation CreateAssets($input: [CreateAssetInput!]!) { createAssets(input: $input) { __typename ... on Asset { id name source preview mimeType } ... on MimeTypeError { errorCode message } } }`,
            variables: {
                input: [
                    {
                        file: null,
                        tags: ['uploaded'],
                    },
                ],
            },
        };

        const map = {
            '0': ['variables.input.0.file'],
        };

        const formData = new FormData();
        formData.append('operations', JSON.stringify(operations));
        formData.append('map', JSON.stringify(map));
        formData.append('0', file, file.name || 'file.jpg');

        console.log('[CreateAssets] Uploading file:', {
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            url: TEMP_END_POINT,
            operations: JSON.stringify(operations),
            map: JSON.stringify(map),
        });

        const res = await axios.post(TEMP_END_POINT, formData);

        console.log('[CreateAssets] Response:', {
            status: res.status,
            data: res.data,
            errors: res.data?.errors,
        });

        if (res.data.errors) {
            const errorMessage = res.data.errors[0]?.message || 'Tải ảnh thất bại';
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const asset = res.data?.data?.createAssets?.[0];

        if (asset?.__typename === 'Asset') {
            return asset.source;
        } else if (asset?.__typename === 'MimeTypeError') {
            const errorMessage = `Lỗi định dạng file: ${asset.message}`;
            if (onError) {
                onError(errorMessage);
            }
            return null;
        }

        const errorMessage = 'Tải ảnh thất bại - Không có dữ liệu';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    } catch (error) {
        console.error('[CreateAssets] Error:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status,
            statusText: error.response?.statusText,
        });

        const errorMessage = error.response?.data?.errors?.[0]?.message ||
            error.response?.data?.message ||
            error.message ||
            'Tải ảnh thất bại';
        if (onError) {
            onError(errorMessage);
        }
        return null;
    }
};
