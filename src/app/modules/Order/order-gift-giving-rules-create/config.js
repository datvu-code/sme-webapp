import { FormattedMessage } from "react-intl";

const RADIO_SINGLE_1 = [
    {
        value: 'fixed',
        label: <FormattedMessage defaultMessage="Tặng quà cố định" />,
        tooltip: <FormattedMessage defaultMessage='Đơn hàng có bao nhiêu sản phẩm chính cũng chỉ tặng 1 lần quà. Quà tặng của các sản phẩm chính là như nhau' />
    },
    {
        value: 'multiple',
        label: <FormattedMessage defaultMessage="Tặng quà theo từng sản phẩm" />,
        tooltip: <FormattedMessage defaultMessage='Đơn hàng có bao nhiêu sản phẩm chính sẽ được tặng bấy nhiêu quà. Có thể cấu hình quà tặng theo từng sản phẩm chính.' />
    },
];

const RADIO_SINGLE_2 = [
    {
        value: 'one',
        label: <FormattedMessage defaultMessage="Tặng 1 quà bất kỳ" />,
        tooltip: <FormattedMessage defaultMessage='Hệ thống sẽ tự động thêm bất kỳ 1 trong các quà tặng có trong danh sách vào đơn hàng thoả mãn điều kiện.' />
    },
    {
        value: 'all',
        label: <FormattedMessage defaultMessage="Tặng tất cả quà tặng" />,
        tooltip: <FormattedMessage defaultMessage='Hệ thống sẽ thêm tất cả các quà tặng có trong danh sách vào đơn hàng thoả mãn điều kiện.' />
    },
];

const TYPE_SME = 'wms';
const TYPE_SC = 'connector';

const RADIO_TYPE_PRODUCT = [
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


const OPTION_1 = [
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

const OTHER = [
    {
        value: 1,
        label: <FormattedMessage defaultMessage="Áp dụng đồng thời với các quy tắc quà tặng khác" />,
    },
    {
        value: 2,
        label: <FormattedMessage defaultMessage="Không tự động thêm quà tặng khi tồn sẵn sàng bán đã hết " />,
    },
];

const MESSAGE_OUT_OF_STOCK = <FormattedMessage defaultMessage="Số lượng sản phẩm không được lớn hơn tồn" />

const APPLY_TYPE = [{
    label: <FormattedMessage defaultMessage="Quy tắc đồng thời" />,
    value: "parallel"
},
{
    label: <FormattedMessage defaultMessage="Quy tắc ưu tiên" />,
    value: "priority"
}]

const PRIORITY = Array.from({ length: 100 }, (_, index) => {
    const value = index + 1
    return { value, label: value }
});

const countStockAvailable = (inventories = []) => {
    let total = 0;
    inventories?.forEach(i => {
        total += i?.stock_available
    })
    return total
}

const get_sc_variant_asset = (product, variant) => {
    let _asset = null
    try {
        let _sc_product_attributes_value = JSON.parse(variant?.sc_product_attributes_value)
        let _variantAttributeValue = product?.variantAttributeValues?.find(_value => {
            return _value.scVariantValueAssets?.length > 0 && _sc_product_attributes_value.some(_v => _v == _value.ref_index)
        })
        if (!!_variantAttributeValue) {
            _asset = _variantAttributeValue.scVariantValueAssets[0]
        }
    } catch (error) {

    }
    try {
        if (!_asset) {
            let _variantAttributeValue = _.sortBy(product?.productAssets || [], 'position')
            if (!!_variantAttributeValue) {
                _asset = _variantAttributeValue[0]
            }
        }
    } catch (error) {

    }
    return _asset;
}

const PREHANDLE_STATUS = {
    MISS_PRODUCT: 1,
    MISS_FIELD: 2
}

const prepareForCreate = async (validateForm, values, setErrors, handleSubmit) => {
    const errors = await validateForm(values);
    const _errors = {};
    const is_type_sc = values['item_by_type'] == TYPE_SC;
    const is_type_sme = values['item_by_type'] == TYPE_SME;
    const res = []

    const check_timeHappening = values['check_timeHappening']
    const timeHappening = values['timeHappening'];
    if (!!check_timeHappening && timeHappening.length == 2) {
        const start = timeHappening[0];
        const end = timeHappening[1];
        if (new Date(start).getTime() > new Date(end).getTime())
            _errors['timeHappening'] = "Thời gian kết thúc phải lớn hơn thời gian bắt đầu"
        if (new Date(start).getTime() < Date.now())
            _errors['timeHappening'] = "Thời gian bắt đầu phải lớn hơn thời gian hiện tại"
    }
    const isFixed = values['radio_single_1'] == 'fixed'
    const variants = is_type_sme ? (values['products']?.map(p => p?.sme_catalog_product_variants)?.flat() ?? []) :
        is_type_sc ? (values['scProducts']?.map(p => p?.productVariants)?.flat() ?? []) : [];
    if (!!values['check_product'] && variants?.length == 0) {
        res.push(PREHANDLE_STATUS.MISS_PRODUCT)
        _errors['products'] = 'Vui lòng chọn sản phẩm chính'
    }
    variants?.forEach(v => {
        if (is_type_sme && v?.minBuy > countStockAvailable(v?.inventories)) _errors['product-' + v?.id] = MESSAGE_OUT_OF_STOCK
        if (is_type_sc && v?.minBuy > v?.sellable_stock) _errors['product-' + v?.id] = MESSAGE_OUT_OF_STOCK
    })

    if (isFixed) {
        const gifts = values['gifts']['fixed']?.map(p => p?.sme_catalog_product_variants)?.flat();
        gifts?.forEach(v => {
            if (v?.minBuy > countStockAvailable(v?.inventories)) _errors['fixed-' + v?.id] = MESSAGE_OUT_OF_STOCK
        })
    }
    else {
        const act_same_reward = values['check_1']?.includes(1);
        // trường hợp không chọn hàng hoá thì vẫn gửi quà tặng lên
        if (variants?.length) {
            variants?.forEach(v => {
                const gifts = (act_same_reward ? values['gifts']["multiple2"] : values['gifts'][v?.id] ?? [])?.map(p => p?.sme_catalog_product_variants)?.flat()
                gifts?.forEach(g => {
                    if (g?.minBuy > countStockAvailable(g?.inventories)) _errors['multiple2-' + (act_same_reward ? "" : (v?.id + "-")) + g?.id] = MESSAGE_OUT_OF_STOCK
                })
            })
        }
        else {
            const gifts = (values['gifts']["multiple1"] ?? [])?.map(p => p?.sme_catalog_product_variants)?.flat()
            gifts?.forEach(g => {
                if (g?.minBuy > countStockAvailable(g?.inventories)) _errors['multiple1-' + g?.id] = MESSAGE_OUT_OF_STOCK
            })
        }
    }

    if (Object.values({ ...errors, ..._errors }).length > 0) {
        console.log({ ...errors, ..._errors });
        handleSubmit();
        setErrors({ ...errors, ..._errors }) // set lại như này để hiện cảnh báo ở những field mình tự custome error
        res.push(PREHANDLE_STATUS.MISS_FIELD)
    }

    return res;
}
export { RADIO_SINGLE_1, RADIO_SINGLE_2, OPTION_1, OTHER, APPLY_TYPE, PRIORITY, countStockAvailable, RADIO_TYPE_PRODUCT, TYPE_SC, TYPE_SME, get_sc_variant_asset, prepareForCreate, PREHANDLE_STATUS }