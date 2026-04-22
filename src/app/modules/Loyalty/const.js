import { FormattedMessage } from 'react-intl';

export const INITIAL_VALUES_EARNING = {
    campaignName: '',
    event: null,
    unitPrice: null,
    points: '',
    isEnableRank: false,
    levels: [],
    channel: [],
    store: [],
    startTime: null,
    endTime: null,
    withoutEndTime: false,
    applyWithOtherCampaigns: false,
};

export const INITIAL_VALUES_REDEEMING = {
    campaignName: '',
    minimumValue: null,
    exchangePercentage: null,
    unitPrice: null,
    points: '1',
    isEnableRank: false,
    levels: [],
    channel: [],
    store: [],
    startTime: null,
    endTime: null,
    withoutEndTime: false,
    applyWithOtherCampaigns: false,
};

export const ORDER_COMPLETION = "order_completion";
export const REGISTRATION = "registration";
export const PROGRAM_STATUS = {
    pending: "pending",
    active: "active",
    completed: "completed"
}

export const PROGRAM_TYPES = {
    earn: "earn",
    redeem: "redeem"
}

export const PROGRAM_TYPE_OPTIONS = [
    {
        id: 1,
        title: <FormattedMessage defaultMessage="Chương trình tích điểm" />,
        value: PROGRAM_TYPES.earn
    },
    {
        id: 2,
        title: <FormattedMessage defaultMessage="Chương trình đổi điểm" />,
        value: PROGRAM_TYPES.redeem
    }
]

export const CUSTOMER_STATUS = {
    inactive: "inactive",
    active: "active"
}
export const TABS_PROGRAM_LOYALTY = [
    {
        id: 1,
        title: <FormattedMessage defaultMessage="Chương trình tích điểm" />,
        route: "/loyalty/program-list"
    },
    {
        id: 2,
        title: <FormattedMessage defaultMessage="Chương trình đổi điểm" />,
        route: "/loyalty/redeem-program-list"
    }
]
export const EVENT_OPTIONS = [
    // {
    //     value: 1,
    //     code: ORDER_COMPLETION,
    //     label: "Đơn hàng thành công"
    // },
    {
        value: 2,
        code: REGISTRATION,
        label: "Đăng ký tài khoản thành công"
    },
    {
        value: 3,
        code: ORDER_COMPLETION,
        label: "Đơn hàng mới"
    },
]

export const POINT_EXPIRY_TYPES = {
    never: "never",
    yearly: "yearly",
};

export const getPointExpiryOptions = (formatMessage) => ([
    { value: POINT_EXPIRY_TYPES.never, label: formatMessage({ defaultMessage: 'Không bao giờ hết hạn' }) },
    { value: POINT_EXPIRY_TYPES.yearly, label: formatMessage({ defaultMessage: 'Hết hạn cố định hàng năm' }) },
]);
export const LIMIT_OPTIONS = [25, 50, 100];
