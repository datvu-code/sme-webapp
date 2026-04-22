import { FormattedMessage } from "react-intl";

export const ORDER_COUNT_OPTION = [
    {
        label: <FormattedMessage defaultMessage="<100" />,
        value: '<100'
    },
    {
        label: <FormattedMessage defaultMessage="100-500" />,
        value: '100-500'
    },
    {
        label: <FormattedMessage defaultMessage="500-1000" />,
        value: '500-1000'
    },
    {
        label: <FormattedMessage defaultMessage=">1000" />,
        value: '>1000'
    }
]

export const BUSSINESS_TYPE_OPTION = [
    {
        label: <FormattedMessage defaultMessage="Cá nhân" />,
        value: 'individual'
    },
    {
        label: <FormattedMessage defaultMessage="Hộ kinh doanh" />,
        value: 'household'
    },
    {
        label: <FormattedMessage defaultMessage="Doanh nghiệp" />,
        value: 'enterprise'
    },
]

export const CHANNEL_OPTION = [
    {
        label: <FormattedMessage defaultMessage="Shopee" />,
        value: 'shopee'
    },
    {
        label: <FormattedMessage defaultMessage="Lazada" />,
        value: 'lazada'
    },
    {
        label: <FormattedMessage defaultMessage="Tiktok Shop" />,
        value: 'tiktok'
    },
    {
        label: <FormattedMessage defaultMessage="Tiki" />,
        value: 'tiki'
    },
    {
        label: <FormattedMessage defaultMessage="Facebook" />,
        value: 'facebook'
    },
    {
        label: <FormattedMessage defaultMessage="Zalo" />,
        value: 'zalo'
    },
    {
        label: <FormattedMessage defaultMessage="Offline" />,
        value: 'offline'
    },
    {
        label: <FormattedMessage defaultMessage="Website" />,
        value: 'website'
    },
]