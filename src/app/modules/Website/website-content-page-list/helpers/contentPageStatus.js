export const contentPageStatus = {
    getStatusColor: (status) => {
        switch (status) {
            case 'visible':
                return { color: '#28a745', dotColor: '#28a745', backgroundColor: '#E6F4EA' };
            case 'hidden':
                return { color: '#6c757d', dotColor: '#6c757d', backgroundColor: '#F1F3F4' };
            case 'draft':
                return { color: '#ff9800', dotColor: '#ff9800', backgroundColor: '#FFF7E6' };
            default:
                return { color: '#6c757d', dotColor: '#6c757d', backgroundColor: '#F1F3F4' };
        }
    },

    getStatusLabel: (status, formatMessage) => {
        switch (status) {
            case 'visible':
                return formatMessage({ defaultMessage: 'Hiển thị' });
            case 'hidden':
                return formatMessage({ defaultMessage: 'Đã ẩn' });
            case 'draft':
                return formatMessage({ defaultMessage: 'Bản nháp' });
            default:
                return '';
        }
    }
};
