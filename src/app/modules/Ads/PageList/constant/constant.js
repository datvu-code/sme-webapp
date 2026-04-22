import React from "react";
import { FormattedMessage } from "react-intl";

export const PAGE_DEFAULT = 1;
export const LIMIT_DEFAULT = 25;

export const DEFAULT_CHANNEL = "tiktok";

export const GMV_MAX = 'GMV_MAX';

export const STATUS_ACTIVE = {
    ENABLE: 'ENABLE',
    DISABLE: 'DISABLE',
};

export const STATUS_OPTIONS = [
    {
        label: <FormattedMessage defaultMessage="Tất cả" />,
        value: '',
    },
    {
        label: <FormattedMessage defaultMessage="Đang hoạt động" />,
        value: STATUS_ACTIVE.ENABLE,
    },
    {
        label: <FormattedMessage defaultMessage="Không hoạt động" />,
        value: STATUS_ACTIVE.DISABLE,
    }
]

// export const SYNC_STATUS_NOT_SYNC = 1;
export const SYNC_STATUS_SYNCED = 1;
// export const SYNC_STATUS_SYNCING = 3;
export const SYNC_STATUS_ERROR = 2;

export const SYNC_STATUS_OPTIONS = [
    {
        label: <FormattedMessage defaultMessage="Tất cả" />,
        value: '',
    },
    {
        label: <FormattedMessage defaultMessage="Đã đồng bộ" />,
        value: SYNC_STATUS_SYNCED,
        color: '#3DA153',
    },
    {
        label: <FormattedMessage defaultMessage="Đồng bộ lỗi" />,
        value: SYNC_STATUS_ERROR,
        color: '#F80D0D',
    }
]


export const OBJECT_CAMPAIGN_TYPE_PRODUCT = 'PRODUCT';
export const OBJECT_CAMPAIGN_TYPE_LIVE = 'LIVE';
export const CAMPAIGN_TYPE = {
    OBJECT_CAMPAIGN_TYPE_PRODUCT,
    OBJECT_CAMPAIGN_TYPE_LIVE,
};

export const TABS_CAMPAIGN = [
    {
        title: 'Product GMV Max',
        value: CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT,
    },
    {
        title: 'Live GMV Max',
        value: CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE,
    },
];

const SEARCH_TYPE_NAME = 'name';
const SEARCH_TYPE_REF_ID = 'ref_id';
const SEARCH_TYPE_PRODUCT = 'product';
const SEARCH_TYPE_TT_ACCOUNT = 'tt_account';

export const SEARCH_TYPE_OPTIONS_PRODUCT = [
    {
        label: <FormattedMessage defaultMessage="Tên chiến dịch" />,
        value: SEARCH_TYPE_NAME,
        placeholder: "Nhập tên chiến dịch"
    },
    {
        label: <FormattedMessage defaultMessage="ID chiến dịch" />,
        value: SEARCH_TYPE_REF_ID,
        placeholder: "Nhập ID chiến dịch"
    },
    {
        label: <FormattedMessage defaultMessage="ID sản phẩm" />,
        value: SEARCH_TYPE_PRODUCT,
        placeholder: "Nhập ID sản phẩm"
    },
]

export const SEARCH_TYPE_OPTIONS_LIVE = [
    {
        label: <FormattedMessage defaultMessage="Tên chiến dịch" />,
        value: SEARCH_TYPE_NAME,
        placeholder: "Nhập tên chiến dịch"
    },
    {
        label: <FormattedMessage defaultMessage="ID chiến dịch" />,
        value: SEARCH_TYPE_REF_ID,
        placeholder: "Nhập ID chiến dịch"
    },
    {
        label: <FormattedMessage defaultMessage="ID tài khoản Tik Tok có sẵn" />,
        value: SEARCH_TYPE_TT_ACCOUNT,
        placeholder: "Nhập ID tài khoản Tik Tok có sẵn"
    },
]


export const SECONDARY_STATUS_MAP = [
    {
        value: 0,
        label: 'Không hoạt động',
        color: '#ff3d3d',
    },
    {
        value: 1,
        label: 'Đang hoạt động',
        color: '#4ec368',
    },
    {
        value: 2,
        label: 'Không phân phối',
        color: '#ffca2d',
    },
]

export const AVAILABLE = "available";
export const UNAVAILABLE = "unavailable";

export const INVENTORY_STATUS_MAP = [
    {
        value: UNAVAILABLE,
        label: 'Hết hàng',
        color: '#ff3d3d',
    },
    {
        value: AVAILABLE,
        label: 'Còn hàng',
        color: '#4ec368',
    }
]

export const ONGOING = 'ONGOING';
export const END = 'END';

export const STATUS_LIVE_MAP = [
    {
        value: END,
        label: 'Đã kết thúc',
        color: '#595959',
    },
    {
        value: ONGOING,
        label: 'Đang diễn ra',
        color: '#4ec368',
    },
]

export const SCHEDULE_FROM_NOW = 'SCHEDULE_FROM_NOW';
export const SCHEDULE_START_END = 'SCHEDULE_START_END';

export const SORT_TYPE = {
    ASC: 'asc',
    DESC: 'desc',
}