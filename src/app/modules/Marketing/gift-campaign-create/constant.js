import React from "react";
import { FormattedMessage } from "react-intl";

const TYPE_SME = 'warehouse'; // type của product - kho
const TYPE_SC = 'platform'; // type của product - sàn

const PREHANDLE_STATUS = {  // check sản phẩm chính
    MISS_PRODUCT: 1, // không chọn sản phẩm chính
    MISS_FIELD: 2, // không nhập đầy đủ các trường thông tin đã được khoanh đỏ
    MISS_CRM: 3 // không chọn khách hàng
}

const ITEM_TYPE_SME = 'sme'; // dùng cho import file kho
const ITEM_TYPE_PLATFORM = 'platform'; // dùng cho import file sàn

const MESSAGE_OUT_OF_STOCK = <FormattedMessage defaultMessage="Số lượng sản phẩm không được lớn hơn tồn" />

const MESSAGE_MISS_CRM = <FormattedMessage defaultMessage="Vui lòng chọn khách hàng" />

const ACT_TYPE_FIXED = 'fixed';
const ACT_TYPE_MULTIPLE = 'multiple';

const GIFT_APPLY_MODE_OPTIONS = [ // chọn cách tặng quà
    {
        value: ACT_TYPE_FIXED,
        label: <FormattedMessage defaultMessage="Tặng quà theo đơn hàng" />,
        tooltip: <FormattedMessage defaultMessage='Đơn hàng có bao nhiêu sản phẩm chính cũng chỉ tặng 1 lần quà. Quà tặng của tất cả sản phẩm chính là như nhau.' />
    },
    {
        value: ACT_TYPE_MULTIPLE,
        label: <FormattedMessage defaultMessage="Tặng quà theo từng sản phẩm" />,
        tooltip: <FormattedMessage defaultMessage='Đơn hàng có bao nhiêu sản phẩm chính sẽ được tặng bấy nhiêu quà. Có thể cấu hình quà tặng theo từng sản phẩm chính.' />
    },
];

const RADIO_TYPE_PRODUCT = [ // chọn sản phẩm sàn - kho
    {
        value: TYPE_SME,
        label: <FormattedMessage defaultMessage="Sản phẩm kho" />,
        // tooltip: <FormattedMessage defaultMessage='Hệ thống sẽ tự động thêm bất kỳ 1 trong các quà tặng có trong danh sách vào đơn hàng thoả mãn điều kiện.' />
    },
    {
        value: TYPE_SC,
        label: <FormattedMessage defaultMessage="Sản phẩm sàn" />,
        // tooltip: <FormattedMessage defaultMessage='Hệ thống sẽ thêm tất cả các quà tặng có trong danh sách vào đơn hàng thoả mãn điều kiện.' />
    },
];

const PER_PRODUCT_GIFT_OPTIONS = [ // chọn cách tặng quà theo từng sản phẩm chính
    {
        value: 1,
        label: <FormattedMessage defaultMessage="Tặng quà giống nhau" />,
        tooltip: <FormattedMessage defaultMessage='Tất cả các sản phẩm chính đều có cùng 1 sản phẩm quà tặng.' />
    },
    {
        value: 2,
        label: <FormattedMessage defaultMessage="Tặng quà gấp bội" />,
        tooltip: <FormattedMessage defaultMessage='Tặng quà gấp 2,3,... lần theo số lượng mua tương ứng của sản phẩm chính.' />
    },
];

const GIFT_COMBINE_OPTIONS = [
    {
        value: 1,
        label: <FormattedMessage defaultMessage="Áp dụng đồng thời với các quy tắc quà tặng khác" />,
    },
];

const PRIORITY_OPTIONS = "priority";
const PARALLEL_OPTIONS = "parallel";

export {
    TYPE_SME,
    TYPE_SC,
    PREHANDLE_STATUS,
    ITEM_TYPE_SME,
    ITEM_TYPE_PLATFORM,
    MESSAGE_OUT_OF_STOCK,
    GIFT_APPLY_MODE_OPTIONS,
    RADIO_TYPE_PRODUCT,
    PER_PRODUCT_GIFT_OPTIONS,
    GIFT_COMBINE_OPTIONS,
    PRIORITY_OPTIONS,
    PARALLEL_OPTIONS,
    ACT_TYPE_FIXED,
    ACT_TYPE_MULTIPLE,
    MESSAGE_MISS_CRM,
};