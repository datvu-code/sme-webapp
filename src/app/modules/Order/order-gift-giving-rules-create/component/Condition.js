import dayjs from 'dayjs';
import { Field, useFormikContext } from 'formik';
import React, { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import makeAnimated from 'react-select/animated';
import DateRangePicker from 'rsuite/DateRangePicker';
import { Checkbox, InputVertical } from '../../../../../_metronic/_partials/controls';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import HoverImage from '../../../../../components/HoverImage';
import InfoProduct from '../../../../../components/InfoProduct';
import { formatNumberToCurrency } from '../../../../../utils';
import AddSmeProductsModal from './AddSmeProductsModal';
import { ConfirmModal, ModalConformAction } from './Modals';
import { RADIO_SINGLE_1, RADIO_TYPE_PRODUCT, TYPE_SC, TYPE_SME, countStockAvailable, get_sc_variant_asset } from '../config';
import { RadioGroup } from '../../../../../_metronic/_partials/controls/forms/RadioGroup';
import AddScProductsModal from './AddScProductsModal';
import { useToasts } from 'react-toast-notifications';
import { InfoIcon } from '../../order-v2/Icon';
import ImportFileSmeProductModal from './ImportFileSmeProductModal';
import ImportFileScProductModal from './ImportFileScProductModal';

const ITEM_TYPE_SME = 'sme';
const ITEM_TYPE_PLATFORM = 'platform';

const Condition = ({ dataStore, }) => {
    const { formatMessage } = useIntl()
    const animatedComponents = makeAnimated();
    const { setFieldValue, values, errors } = useFormikContext()
    const [confirmObj, setConfirmObj] = useState(null);

    const [channelsActive, optionsStores] = useMemo(() => {
        const channels = dataStore?.op_connector_channels
        const stores = dataStore?.sc_stores
        const channelsActive = channels?.filter(channel => {
            return stores?.some(sa => sa?.connector_channel_code === channel?.code)
        });
        let _optionsChannel = channelsActive?.map(_channel => ({
            label: _channel?.name,
            logo: _channel?.logo_asset_url,
            value: _channel?.code
        })) || [];

        let __optionsStores = stores?.flatMap(_store => {
            const channel = _optionsChannel?.find(cn => cn?.value == _store?.connector_channel_code)
            if (!!channel)
                return {
                    label: _store?.name,
                    logo: channel?.logo,
                    value: _store?.id,
                    channel: channel?.value
                }
            return null
        })?.filter(s => !!s) || []

        const defaultChannel = { label: formatMessage({ defaultMessage: "Tất cả" }), value: "all", secondaryValue: _optionsChannel?.map(c => c?.value) }
        const defaultStore = { label: formatMessage({ defaultMessage: "Tất cả" }), value: 'all', secondaryValue: __optionsStores?.map(s => s?.value) }
        if (!values['isEdit']) {
            setFieldValue('channel', [defaultChannel])
            setFieldValue('store', [defaultStore])
        }
        return [
            [defaultChannel, ..._optionsChannel],
            [defaultStore, ...__optionsStores]
        ];
    }, [dataStore]);

    const onChangeConfig = (key, value, oldValue) => {
        // nếu đã chọn sàn/shop/hàng hoá điều kiện/quà theo từng sản phẩm thì hiện thông báo
        let hasData = false;
        if (values['item_by_type'] == TYPE_SC && !!values['scProducts']?.length) hasData = true;
        if (values['item_by_type'] == TYPE_SME && !!values['products']?.length) hasData = true;
        if (values['radio_single_1'] == RADIO_SINGLE_1[1].value) {
            const sameGift = values['check_1']?.includes(1)
            if (sameGift && values['gifts']["multiple2"]?.length)
                hasData = true
            if (!sameGift && JSON.stringify(values['gifts'] || {}) != "{}") hasData = true
        }

        if (hasData) {
            setConfirmObj({ key, value, oldValue })
        }
        else {
            if (key != 'channel' && key != 'store' && key != 'check_channel' && key != 'check_store') setFieldValue('channel', [])
            if (key != 'store' && key != 'check_channel' && key != 'check_store') setFieldValue('store', [])
            if (key == 'check_channel') setFieldValue('check_store', false)
            setFieldValue(key, value);
        }
    }

    const onConfirmChange = (cfobj) => {
        if (cfobj.key != 'channel' && cfobj.key != 'store' && cfobj.key != 'check_channel' && cfobj.key != 'check_store') setFieldValue('channel', [])
        if (cfobj.key != 'store' && cfobj.key != 'check_channel' && cfobj.key != 'check_store') setFieldValue('store', [])
        if (cfobj.key == 'check_channel') setFieldValue('check_store', false)
        setFieldValue(cfobj.key, cfobj.value)
        setFieldValue('products', [])
        setFieldValue('scProducts', [])
        setFieldValue('gifts', {})
    }

    return (
        <div className='px-4 border mt-4'>
            <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                {formatMessage({ defaultMessage: "ĐIỀU KIỆN", })}
            </h3>
            <div className="row pb-4 align-items-center">
                <div className="col-2 d-flex align-items-center">
                    <Checkbox
                        isSelected={values?.check_product}
                        onChange={(e) => {
                            setFieldValue('check_product', e.target.checked)
                            if (!e.target.checked) {
                                if (values['radio_single_1'] == "multiple") {
                                    setFieldValue('radio_single_1', "fixed")
                                    setFieldValue('gifts', {})
                                }
                            }
                        }}
                        disabled={!!values['isEditButDisable']}
                    />
                    {formatMessage({ defaultMessage: 'Sản phẩm chính' })}
                </div>
                <div className='col-3' style={{ zIndex: 6 }}>
                    <Field name={`item_by_type`}
                        component={RadioGroup}
                        className="mb-0"
                        value={values['item_by_type']}
                        customFeedbackLabel={" "}
                        options={RADIO_TYPE_PRODUCT}
                        disabled={!values['check_product'] || !!values['isEdit']}
                        onChangeOption={(value) => {
                            onChangeConfig('item_by_type', value, values?.item_by_type)
                        }}
                    />
                </div>
            </div>
            <div className="row pb-4 align-items-center">
                <div className="col-2 d-flex align-items-center">
                    <Checkbox
                        isSelected={values?.check_channel}
                        onChange={(e) => {
                            onChangeConfig('check_channel', e.target.checked)
                        }}
                        disabled={!!values['isEditButDisable']}
                    />
                    {formatMessage({ defaultMessage: 'Sàn' })}

                </div>
                <div className='col-3' style={{ zIndex: 6 }}>
                    {values['item_by_type'] == TYPE_SME &&
                        <Field
                            name="channel"
                            component={ReSelectVertical}
                            style={{ marginBottom: 0 }}
                            placeholder={formatMessage({ defaultMessage: 'Chọn sàn' })}
                            components={animatedComponents}
                            onChanged={_values => {
                                const indexOfAllOption = _values?.findIndex(v => v.value == "all")
                                // if (indexOfAllOption == 0 && _values?.length > 1) {
                                //     console.log(1);
                                //     // trường hợp bỏ chọn all / chọn 1 option khác all
                                //     const newValues = _values?.filter(c => c?.value != "all")
                                //     // if (newValues?.length == 0)
                                //     setFieldValue('store', []) // bỏ chọn hết sàn rồi hoặc chọn option khác all thì cũng clear sàn
                                //     setFieldValue("channel", newValues)
                                // }
                                // else
                                if (indexOfAllOption > 0) {
                                    // chọn thêm all => giữ nguyên store
                                    setFieldValue("channel", [{ label: formatMessage({ defaultMessage: "Tất cả" }), value: 'all' }])
                                }
                                else {
                                    // clear
                                    const _store = values?.store ?? [];
                                    const storesSelected = _store?.filter(s => _values?.some(c => c?.value == s?.channel));
                                    setFieldValue("store", storesSelected)
                                    setFieldValue("channel", _values)
                                }
                            }}
                            isDisabled={!values?.check_channel || !!values['isEditButDisable']}
                            value={values?.channel}
                            customFeedbackLabel={' '}
                            options={values['channel']?.some(c => c?.value == "all") ? [] : channelsActive}
                            required
                            isMulti
                            formatOptionLabel={(option, idx) => {
                                return <div key={idx}>
                                    {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                    {option.label}
                                </div>
                            }}
                        />}
                    {values['item_by_type'] == TYPE_SC &&
                        <Field
                            name="channel"
                            component={ReSelectVertical}
                            style={{ marginBottom: 0 }}
                            placeholder={formatMessage({ defaultMessage: 'Chọn sàn' })}
                            components={animatedComponents}
                            onChanged={_values => {
                                if (!_values) {
                                    onChangeConfig('channel', [], values?.channel);
                                }
                                else {
                                    const val = _values[_values.length - 1];
                                    onChangeConfig('channel', [val], values?.channel);
                                }
                                // setFieldValue('store', [])
                            }}
                            isDisabled={!values?.check_channel || !!values['isEditButDisable']}
                            value={values?.channel}
                            customFeedbackLabel={' '}
                            options={channelsActive.filter(_ => _?.value != "all")}
                            required
                            isMulti
                            formatOptionLabel={(option, idx) => {
                                return <div key={idx}>
                                    {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                    {option.label}
                                </div>
                            }}
                        />}
                </div>
            </div>
            <div className="row pb-4 align-items-center">
                <div className="col-2 d-flex align-items-center">
                    <Checkbox
                        isSelected={values?.check_store}
                        onChange={(e) => {
                            onChangeConfig('check_store', e.target.checked)
                        }}
                        disabled={!!values['isEditButDisable']}
                    />
                    {formatMessage({ defaultMessage: 'Gian hàng' })}

                </div>
                <div className='col-3 z-5'>
                    {values['item_by_type'] == TYPE_SME && <Field
                        name="store"
                        component={ReSelectVertical}
                        style={{ marginBottom: 0 }}
                        placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                        components={animatedComponents}
                        value={values?.store}
                        customFeedbackLabel={' '}
                        isMulti
                        options={optionsStores?.filter(s => {
                            if (values?.store?.some(c => c?.value == "all")) return false
                            if (!!values['check_channel'] && !values['channel']?.length) return false // có check channel nhưng không chọn channel thì sẽ không có option store để chọn
                            if (!values['channel']?.length || !values['check_channel'] || values['channel']?.some(c => c?.value == 'all')) return true; // nếu chưa chọn sàn nào hoặc không checkbox chọn sàn thì hiện hết option
                            return values['channel']?.some(c => c?.value == s?.channel) // chỉ lấy store theo sàn
                        })}
                        onChanged={values => {
                            const indexOfAllOption = values?.findIndex(v => v.value == "all")
                            if (indexOfAllOption == 0 && values?.length > 1) {
                                setFieldValue("store", values?.filter(c => c?.value != "all"))
                            }
                            else if (indexOfAllOption > 0) {
                                setFieldValue("store", [{ label: formatMessage({ defaultMessage: "Tất cả" }), value: 'all' }])
                            }
                            else {
                                setFieldValue("store", values)
                            }
                        }}
                        required
                        isDisabled={!values?.check_store || !!values['isEditButDisable']}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div>
                                {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                {option.label}
                            </div>
                        }}
                    />}
                    {values['item_by_type'] == TYPE_SC && <Field
                        name="store"
                        component={ReSelectVertical}
                        style={{ marginBottom: 0 }}
                        placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                        components={animatedComponents}
                        value={values?.store}
                        customFeedbackLabel={' '}
                        isMulti
                        options={optionsStores?.filter(s => {
                            if (s.value == 'all') return false
                            if (values?.store?.some(c => c?.value == "all")) return false
                            if (!!values['check_channel'] && !values['channel']?.length) return false // có check channel nhưng không chọn channel thì sẽ không có option store để chọn
                            if (!values['channel']?.length || !values['check_channel'] || values['channel']?.some(c => c?.value == 'all')) return true; // nếu chưa chọn sàn nào hoặc không checkbox chọn sàn thì hiện hết option
                            return values['channel']?.some(c => c?.value == s?.channel) // chỉ lấy store theo sàn
                        })}
                        onChanged={_values => {
                            if (!_values) {
                                onChangeConfig('store', [], values?.store);
                            }
                            else {
                                const val = _values[_values.length - 1];
                                onChangeConfig('store', [val], values?.store);
                            }
                        }}
                        required
                        isDisabled={!values?.check_store || !!values['isEditButDisable']}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div>
                                {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                {option.label}
                            </div>
                        }}
                    />}
                </div>
            </div>
            <div className="row pb-4 align-items-center">
                <div className="col-2 d-flex align-items-center">
                    <Checkbox
                        isSelected={values?.check_minPrice}
                        onChange={(e) => {
                            setFieldValue('check_minPrice', e.target.checked)
                        }}
                        disabled={!!values['isEditButDisable']}
                    />
                    {formatMessage({ defaultMessage: 'Giá trị tối thiểu' })}
                    <InfoIcon text={formatMessage({ defaultMessage: "Giá trị tối thiểu = Tổng tiền của tất cả sản phẩm trong đơn hàng (theo giá niêm yết) − Tổng trợ giá sản phẩm. Không bao gồm mã giảm giá." })} />
                </div>
                <div className='col-3'>
                    <Field
                        name="minPrice"
                        component={InputVertical}
                        placeholder=""
                        required
                        type="number"
                        customFeedbackLabel={' '}
                        addOnRight="đ"
                        disabled={!values?.check_minPrice || !!values['isEditButDisable']}
                    />
                </div>
            </div>
            <div className="row pb-4 align-items-center">
                <div className="col-2 d-flex align-items-center">
                    <Checkbox
                        isSelected={values?.check_timeHappening}
                        onChange={(e) => {
                            setFieldValue('check_timeHappening', e.target.checked)
                        }}
                        disabled={!!values['isEditButDisable']}
                    />
                    {formatMessage({ defaultMessage: 'Thời gian diễn ra' })}

                </div>
                <div className='col-3'>
                    <DateRangePicker
                        name='timeHappening'
                        character={' - '}
                        className="custome__style__input__date"
                        format={'dd/MM/yyyy HH:mm'}
                        style={!!errors?.timeHappening && values['check_timeHappening'] ? { border: "1px solid #F5222D" } : {}}
                        onChange={(value) => {
                            setFieldValue('timeHappening', value)
                        }}
                        shouldDisableDate={(date) => {
                            const unixDate = dayjs(date).unix();
                            const today = dayjs().subtract(1, 'day').startOf('day').unix();
                            return unixDate <= today;
                        }}
                        value={values['timeHappening']}
                        disabled={!values?.check_timeHappening || !!values['isEditButDisable']}
                        cleanable={!(!values?.check_timeHappening || !!values['isEditButDisable'])}
                        placeholder={formatMessage({ defaultMessage: "Chọn khoảng thời gian" })}
                        locale={{
                            sunday: "CN",
                            monday: "T2",
                            tuesday: "T3",
                            wednesday: "T4",
                            thursday: "T5",
                            friday: "T6",
                            saturday: "T7",
                            ok: formatMessage({ defaultMessage: "Đồng ý" }),
                            today: formatMessage({ defaultMessage: "Hôm nay" }),
                            yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                            hours: formatMessage({ defaultMessage: "Giờ" }),
                            minutes: formatMessage({ defaultMessage: "Phút" }),
                            seconds: formatMessage({ defaultMessage: "Giây" }),
                            formattedMonthPattern: "MM/yyyy",
                            formattedDayPattern: "dd/MM/yyyy",
                            last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                        }}
                    />
                    {!!errors?.timeHappening && <span style={{ fontSize: "11.7px", color: "#F5222D", display: "block" }}>{errors?.timeHappening}</span>}
                </div>
            </div>
            {values['item_by_type'] == TYPE_SME && <MainSmeProduct dataStore={dataStore} />}
            {values['item_by_type'] == TYPE_SC && <MainScProduct />}
            {confirmObj && <ConfirmModal show={!!confirmObj} onHide={(cf) => {
                if (cf) {
                    onConfirmChange(confirmObj)
                }
                else {
                    setFieldValue(confirmObj.key, confirmObj.oldValue)
                }
                setConfirmObj(null)
            }} />}
        </div>
    )
}










const MainSmeProduct = ({ dataStore }) => {
    const { formatMessage } = useIntl()
    const { setFieldValue, values, errors } = useFormikContext()
    const [ids, setIds] = useState([])
    const [search, setSearch] = useState('');
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [showImportProduct, setShowImportProduct] = useState(false);
    const [showModalConfirmDeleteCondItem, setShowModalConfirm] = useState(null)
    const products = values['products'] ?? [];// data từ api sme_catalog_product

    const item_type = values['item_by_type'] === 'wms' ? ITEM_TYPE_SME : ITEM_TYPE_PLATFORM;

    const product_search = products?.filter(p => {
        if (!search) return true;
        const variants = (p?.sme_catalog_product_variants ?? [])?.filter(variant => {
            if (!search) return true;
            return !(!!search &&
                !p?.name?.toLowerCase()?.includes(search) &&
                !variant?.name?.toLowerCase()?.includes(search) &&
                !variant?.sku?.toLowerCase()?.includes(search))
        });
        return variants?.length > 0
    })
    const _variants = products?.map(p => p?.sme_catalog_product_variants)?.flat()
    const isSelectAll = _variants.length > 0 && _variants?.length == ids.length//ids.filter(x => data?.scGetPackages.some(order => order.id === x.id))?.length == data?.scGetPackages?.length;

    const alreadyAdded = products?.map(p => {
        // console.log(p, "----------");
        const variants = (p?.sme_catalog_product_variants ?? [])?.map(v => ({ ...v, _disable: true }))
        return { ...p, sme_catalog_product_variants: variants }
    })

    const onDeleteItems = (variantIds = []) => {
        if (!!variantIds?.length && !!!values['isEditButDisable']) {
            const _products = products?.map(_p => {
                // if (p?.id != _p?.id) return _p;
                const list_variants = _p?.sme_catalog_product_variants?.filter(_v => !variantIds?.includes(_v?.id))
                if (!!list_variants?.length)
                    return { ..._p, sme_catalog_product_variants: list_variants } // xoá hàng hoá
                else return null; // xoá hết hàng hoá rồi thì xoá cả sản phẩm luôn
            })?.filter(_ => !!_)
            setFieldValue("products", _products)
        }
    }

    const onChangeMinBuy = (variant, value) => {
        if (value > 0 && !values['isEditButDisable']) {
            setFieldValue("__changed__", true)
            variant.minBuy = value;
            setFieldValue("products", [...products]) // đang xử lý theo tham chiếu nên viết như này vẫn đũng
        }
    }

    const onAddProducts = (products) => {
        const _products = products?.map(p => {
            const productAdded = alreadyAdded.find(_ => _?.id == p?.id)
            const vrs = p?.sme_catalog_product_variants?.map(v => {
                const added = productAdded?.sme_catalog_product_variants.find(_ => _?.id == v?.id)
                return { ...v, ...(!!added ? { minBuy: added?.minBuy } : { minBuy: 1 }) }
            })
            return { ...p, sme_catalog_product_variants: vrs }
        })
        setFieldValue("__changed__", true)
        setFieldValue("products", _products)
    }

    const mergeData = (products, alreadyAdded) => {
        const res = [];
        for (const p of [...alreadyAdded, ...products]) {
            const _p = res.find(_ => _?.id == p?.id);
            if (!_p) {
                res.push(p)
            }
            else {
                const sme_catalog_product_variants = _p?.sme_catalog_product_variants;
                const sme_catalog_product_variants2 = p?.sme_catalog_product_variants;
                let _variants = [];
                for (const v of [...sme_catalog_product_variants, ...sme_catalog_product_variants2]) {
                    if (!_variants.some(_ => _?.id == v?.id)) {
                        _variants.push(v) // nếu chưa có thì push vào
                    }
                    else {
                        // nếu có rồi thì replace (vì đang để thứ tự item được import từ file ở sau nên case này tương ứng với item có trong file => replace)
                        _variants = [..._variants?.filter(_ => _?.id != v?.id), v]
                    }
                }
                _p.sme_catalog_product_variants = _variants;
            }
        }
        setFieldValue("__changed__", true)
        setFieldValue("products", res)
    }

    return <div className="mt-4">
        {
            !!values['check_product'] &&
            <>
                <div className='row justify-content-between'>
                    <div
                        className="input-icon col-6"
                    >
                        <input
                            type="text"
                            className="form-control"
                            placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
                            style={{ height: 37, borderRadius: 6, paddingLeft: "50px" }}
                            onBlur={(e) => {
                                setSearch(e.target.value?.toLowerCase());
                            }}
                            onKeyDown={(e) => {
                                if (e.keyCode == 13) {
                                    setSearch(e.target.value?.toLowerCase());
                                }
                            }}
                        />
                        <span>
                            <i className="flaticon2-search-1 icon-md ml-6"></i>
                        </span>
                    </div>
                    <div className='col-6 d-flex justify-content-end'>
                        <button
                            className="btn btn-primary btn-elevate mr-3"
                            onClick={(e) => {
                                e.preventDefault();
                                setShowImportProduct(true)
                            }}
                            disabled={!!values['isEditButDisable']}
                        >
                            {formatMessage({ defaultMessage: "Tải file" })}
                        </button>

                        <button
                            className="btn btn-primary btn-elevate"
                            onClick={(e) => {
                                e.preventDefault();
                                setShowAddProduct(true)
                            }}
                            disabled={!!values['isEditButDisable']}
                        >
                            {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                        </button>
                    </div>
                </div>

                <div className='d-flex align-items-center mt-3'>
                    <div className="mr-4 text-primary" style={{ fontSize: 14, width: 96 }}>
                        {formatMessage({ defaultMessage: "Đã chọn:" })} {ids?.length}
                    </div>
                    <button className="btn btn-primary btn-elevate" disabled={ids.length == 0 || !!values['isEditButDisable']} onClick={() => {
                        if (!!values['isEdit']) {
                            setShowModalConfirm({ action: 'delete_cond_item', ids: ids, isAll: true })
                            return
                        }
                        setIds([])
                        onDeleteItems(ids)
                    }}>
                        {formatMessage({ defaultMessage: "Xoá hàng loạt" })}
                    </button>
                </div>
                <table className="table table-borderless product-list table-vertical-center mt-3">
                    <thead
                        style={{ background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', borderBottom: '1px solid gray', borderLeft: '1px solid #d9d9d9' }}
                    >
                        <tr className="font-size-lg">
                            <th style={{ fontSize: '14px' }} width="35%">
                                <div className='d-flex'>
                                    <Checkbox
                                        size='checkbox-md'
                                        inputProps={{
                                            'aria-label': 'checkbox',
                                        }}
                                        isSelected={isSelectAll}
                                        onChange={(e) => {
                                            if (isSelectAll) {
                                                setIds([])
                                            } else {
                                                setIds(products?.map(p => p?.sme_catalog_product_variants)?.flat()?.map(v => v?.id))
                                            }
                                        }}
                                        disabled={!!values['isEditButDisable']}
                                    />
                                    <span>{formatMessage({ defaultMessage: 'Thông tin hàng hoá' })}</span>
                                </div>
                            </th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Giá niêm yết' })}</th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Có sẵn' })}</th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="25%">{formatMessage({ defaultMessage: 'Số lượng mua tối thiểu' })}</th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="10%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
                        </tr>
                    </thead>
                    <tbody style={{ minHeight: "100px", position: "relative" }}>
                        {!product_search?.length ? <tr style={{ height: "100px" }}>
                            <span style={{ position: "absolute", lineHeight: "100px", textAlign: "center", width: "100%" }}>
                                {formatMessage({ defaultMessage: "Chưa có hàng hoá nào" })}
                            </span>
                        </tr> : product_search.map((p, idx) => {
                            const variants = p?.sme_catalog_product_variants ?? [];
                            return <>
                                {
                                    variants?.map((variant, _idx) => {
                                        const imgAssets = variant?.sme_catalog_product_variant_assets[0]
                                        return <tr key={_idx}>
                                            <td>
                                                <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                                                    <Checkbox
                                                        size='checkbox-md'
                                                        inputProps={{
                                                            'aria-label': 'checkbox',
                                                        }}
                                                        isSelected={ids.includes(variant?.id)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setIds([...ids, variant?.id])
                                                            }
                                                            else {
                                                                setIds(ids?.filter(i => i != variant?.id))
                                                            }
                                                        }}
                                                        disabled={!!values['isEditButDisable']}
                                                    />
                                                    <div style={{
                                                        backgroundColor: '#F7F7FA',
                                                        width: 68, height: 68,
                                                        borderRadius: 8,
                                                        overflow: 'hidden',
                                                        minWidth: 68
                                                    }} className='mr-6' >
                                                        {
                                                            !!imgAssets && <HoverImage placement="right" defaultSize={{ width: 68, height: 68 }} size={{ width: 320, height: 320 }} url={imgAssets?.asset_url} />
                                                        }
                                                    </div>
                                                    <div className='w-100'>
                                                        <InfoProduct name={p?.name} sku={variant?.sku} productOrder />
                                                        {!!variant?.attributes?.length && <div className='font-weight-normal text-secondary-custom' >{variant?.name?.replaceAll(' + ', ' - ')}</div>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <p className='m-0 text-center'><b>{typeof variant.price == 'number' ? formatNumberToCurrency(variant.price) + ' đ' : '--'}</b></p>
                                            </td>
                                            <td className='text-center'>
                                                {countStockAvailable(variant?.inventories)}
                                            </td>
                                            <td>
                                                <div className='d-flex' style={{ borderRadius: 6, border: "1px solid #e5e5ea", width: "fit-content", margin: "0 auto", height: "40px" }}>
                                                    <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                                                        onClick={() => {
                                                            onChangeMinBuy(variant, variant.minBuy - 1)
                                                        }}>-</div>
                                                    <input type='number' style={{ border: "none", width: "100px", textAlign: "center" }} min={1} className='hide-spin-button'
                                                        value={variant?.minBuy}
                                                        disabled={!!values['isEditButDisable']}
                                                        onChange={(e) => {
                                                            onChangeMinBuy(variant, +e.currentTarget.value)
                                                        }} />
                                                    <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                                                        onClick={() => {
                                                            onChangeMinBuy(variant, variant.minBuy + 1)
                                                        }}>+</div>
                                                </div>
                                                <div className='text-primary text-center'>{errors['product-' + variant?.id]}</div>
                                            </td>
                                            <td className='text-center'>
                                                <button style={{ backgroundColor: 'transparent' }}
                                                    disabled={!!values['isEditButDisable']}
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        if (!!values['isEdit']) {
                                                            setShowModalConfirm({ action: 'delete_cond_item', ids: [variant?.id], isAll: false })
                                                            return;
                                                        }
                                                        onDeleteItems([variant?.id])
                                                    }}>
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill cursor-pointer" viewBox="0 0 16 16">
                                                        <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                                    </svg>
                                                </button>
                                            </td>
                                        </tr>
                                    })
                                }
                            </>
                        })}
                    </tbody>
                </table>

                {showAddProduct && <AddSmeProductsModal
                    dataStore={dataStore}
                    show={showAddProduct}
                    onHide={() => setShowAddProduct(false)}
                    alreadyAdded={alreadyAdded}
                    onAddVariants={products => {
                        onAddProducts(products)
                    }}
                />}

                {showImportProduct && <ImportFileSmeProductModal
                    show={showImportProduct}
                    onHide={(products) => {
                        if (!!products) {
                            mergeData(products, alreadyAdded)
                        }
                        setShowImportProduct(false)
                    }}
                    item_type={item_type}
                />}
                {showModalConfirmDeleteCondItem && <ModalConformAction action={showModalConfirmDeleteCondItem} onHide={(e) => {
                    if (e) {
                        if (!!showModalConfirmDeleteCondItem?.isAll)
                            setIds([])
                        onDeleteItems(showModalConfirmDeleteCondItem?.ids)
                    }
                    setShowModalConfirm(null)
                }} />}
            </>
        }

    </div>
}








const MainScProduct = () => {
    const { formatMessage } = useIntl()
    const { setFieldValue, values, errors } = useFormikContext()
    const [ids, setIds] = useState([])
    const [search, setSearch] = useState('');
    const [showAddProduct, setShowAddProduct] = useState(null);
    const [showImportProduct, setShowImportProduct] = useState(false);
    const item_type = values['item_by_type'] === 'wms' ? ITEM_TYPE_SME : ITEM_TYPE_PLATFORM;

    const [showModalConfirmDeleteCondItem, setShowModalConfirm] = useState(null)
    const { addToast } = useToasts()
    const products = values['scProducts'] ?? [];// data từ api sme_catalog_product
    const product_search = products?.filter(p => {
        if (!search) return true;
        const variants = (p?.productVariants ?? [])?.filter(variant => {
            if (!search) return true;
            return !(!!search &&
                !p?.name?.toLowerCase()?.includes(search) &&
                !variant?.name?.toLowerCase()?.includes(search) &&
                !variant?.sku?.toLowerCase()?.includes(search))
        });
        return variants?.length > 0
    })
    const _variants = products?.map(p => p?.productVariants)?.flat()
    const isSelectAll = _variants.length > 0 && _variants?.length == ids.length
    // ids.filter(x => data?.scGetPackages.some(order => order.id === x.id))?.length == data?.scGetPackages?.length;
    // const alreadyAdded = _variants?.map(v => ({ id: v?.id, pid: v?.product_id, disable: true, minBuy: v?.minBuy }))

    const alreadyAdded = products?.map(p => {
        const variants = (p?.productVariants ?? [])?.map(v => ({ ...v, _disable: true }))
        return { ...p, productVariants: variants }
    })

    const onAddProducts = (products) => {
        console.log(products);
        const _products = products.map((p) => {
        const productAdded = alreadyAdded.find((_) => _?.id == p?.id);
        const vrs = p?.productVariants?.map((v) => {
          const added = productAdded?.productVariants.find(
            (_) => _?.id == v?.id
          );
          return { ...v, minBuy: added?.minBuy ?? 1 };
        });
        return { ...p, productVariants: [...vrs] };
      });

      setFieldValue("__changed__", true);
      setFieldValue("scProducts", [..._products]);
    };

    const mergeData = (products, alreadyAdded) => {
        
        const res = [];
        for (const p of [...alreadyAdded, ...products]) {
            const _p = res.find((_) => _?.id == p?.id);
            if (!_p) {
                res.push(p);
            }
            else {
                const productVariants = _p?.productVariants;
                const productVariants2 = p?.productVariants;
                let _variants = [];
                for (const v of [...productVariants, ...productVariants2]) {
                    if (!_variants.some((_) => _?.id == v?.id)) {
                        _variants.push(v); // nếu chưa có thì push vào
                    }
                    else {
                           // nếu có rồi thì replace (vì đang để thứ tự item được import từ file ở sau nên case này tương ứng với item có trong file => replace)
                           _variants = [..._variants?.filter((_) => _?.id != v?.id), v];
                         }
                }
                _p.productVariants = _variants;
            }
        }

        setFieldValue("__changed__", true);
        setFieldValue("scProducts", res);
    };

    const onDeleteItems = (variantIds = []) => {
        if (!!variantIds?.length && !!!values['isEditButDisable']) {
            const _products = products?.map(_p => {
                // if (p?.id != _p?.id) return _p;
                const list_variants = _p?.productVariants?.filter(_v => !variantIds?.includes(_v?.id))
                if (!!list_variants?.length)
                    return { ..._p, productVariants: list_variants } // xoá hàng hoá
                else return null; // xoá hết hàng hoá rồi thì xoá cả sản phẩm luôn
            })?.filter(_ => !!_)
            setFieldValue("scProducts", _products)
        }
    }

    const onChangeMinBuy = (variant, value) => {
        if (value > 0 && !values['isEditButDisable']) {
            setFieldValue("__changed__", true)
            variant.minBuy = value;
            setFieldValue("scProducts", [...products]) // đang xử lý theo tham chiếu nên viết như này vẫn đũng
        }
    }

    return <div className="mt-4">
        {!!values['check_product'] &&
            <>
                <div className='row justify-content-between'>
                    <div className="input-icon col-6">
                        <input
                            type="text"
                            className="form-control"
                            placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
                            style={{ height: 37, borderRadius: 6, paddingLeft: "50px" }}
                            onBlur={(e) => {
                                setSearch(e.target.value?.toLowerCase());
                            }}
                            onKeyDown={(e) => {
                                if (e.keyCode == 13) {
                                    setSearch(e.target.value?.toLowerCase());
                                }
                            }}
                        />
                        <span>
                            <i className="flaticon2-search-1 icon-md ml-6"></i>
                        </span>
                    </div>
                    <div className='col-6 d-flex justify-content-end'>
                        <button
                            className="btn btn-primary btn-elevate mr-3"
                            onClick={(e) => {
                                e.preventDefault();
                                e.preventDefault();
                                if (!values?.store?.[0]?.value || !values?.check_store) {
                                    addToast(formatMessage({ defaultMessage: "Vui lòng chọn gian hàng trước" }), { appearance: "error" })
                                    return;
                                }
                                setShowImportProduct(true)
                            }}
                            disabled={!!values['isEditButDisable']}
                        >
                            {formatMessage({ defaultMessage: "Tải file" })}
                        </button>

                        <button
                            className="btn btn-primary btn-elevate"
                            onClick={(e) => {
                                e.preventDefault();
                                if (!values?.store?.[0]?.value || !values?.check_store) {
                                    addToast(formatMessage({ defaultMessage: "Vui lòng chọn gian hàng trước" }), { appearance: "error" })
                                    return;
                                }
                                setShowAddProduct(values?.store?.[0]?.value)
                            }}
                            disabled={!!values['isEditButDisable']}
                        >
                            {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                        </button>
                    </div>
                </div>

                <div className='d-flex align-items-center mt-3'>
                    <div className="mr-4 text-primary" style={{ fontSize: 14, width: 96 }}>
                        {formatMessage({ defaultMessage: "Đã chọn:" })} {ids?.length}
                    </div>
                    <button className="btn btn-primary btn-elevate" disabled={ids.length == 0 || !!values['isEditButDisable']} onClick={() => {
                        if (!!values['isEdit']) {
                            setShowModalConfirm({ action: 'delete_cond_item', ids: ids, isAll: true })
                            return
                        }
                        setIds([])
                        onDeleteItems(ids)
                    }}>
                        {formatMessage({ defaultMessage: "Xoá hàng loạt" })}
                    </button>
                </div>
                <table className="table table-borderless product-list table-vertical-center mt-3">
                    <thead style={{ background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', borderBottom: '1px solid gray', borderLeft: '1px solid #d9d9d9' }}>
                        <tr className="font-size-lg">
                            <th style={{ fontSize: '14px' }} width="35%">
                                <div className='d-flex'>
                                    <Checkbox
                                        size='checkbox-md'
                                        inputProps={{
                                            'aria-label': 'checkbox',
                                        }}
                                        isSelected={isSelectAll}
                                        onChange={(e) => {
                                            if (isSelectAll) {
                                                setIds([])
                                            } else {
                                                setIds(products?.map(p => p?.productVariants)?.flat()?.map(v => v?.id))
                                            }
                                        }}
                                        disabled={!!values['isEditButDisable']}
                                    />
                                    <span>{formatMessage({ defaultMessage: 'Thông tin hàng hoá' })}</span>
                                </div>
                            </th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Giá niêm yết' })}</th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="15%">{formatMessage({ defaultMessage: 'Có sẵn' })}</th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="25%">{formatMessage({ defaultMessage: 'Số lượng mua tối thiểu' })}</th>
                            <th style={{ fontSize: '14px', textAlign: 'center' }} width="10%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
                        </tr>
                    </thead>
                    <tbody style={{ minHeight: "100px", position: "relative" }}>
                        {!product_search?.length ? <tr style={{ height: "100px" }}>
                            <span style={{ position: "absolute", lineHeight: "100px", textAlign: "center", width: "100%" }}>
                                {formatMessage({ defaultMessage: "Chưa có hàng hoá nào" })}
                            </span>
                        </tr> : product_search.map((p, idx) => {
                            const variants = p?.productVariants ?? [];
                            return <>
                                {variants?.map((variant, _idx) => {
                                    const imgAssets = get_sc_variant_asset(p, variant)
                                    return <tr key={_idx}>
                                        <td>
                                            <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                                                <Checkbox
                                                    size='checkbox-md'
                                                    inputProps={{
                                                        'aria-label': 'checkbox',
                                                    }}
                                                    isSelected={ids.includes(variant?.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setIds([...ids, variant?.id])
                                                        }
                                                        else {
                                                            setIds(ids?.filter(i => i != variant?.id))
                                                        }
                                                    }}
                                                    disabled={!!values['isEditButDisable']}
                                                />
                                                <div style={{
                                                    backgroundColor: '#F7F7FA',
                                                    width: 68, height: 68,
                                                    borderRadius: 8,
                                                    overflow: 'hidden',
                                                    minWidth: 68
                                                }} className='mr-6' >
                                                    {
                                                        !!imgAssets && <HoverImage placement="right" defaultSize={{ width: 68, height: 68 }} size={{ width: 320, height: 320 }} url={imgAssets?.sme_url} />
                                                    }
                                                </div>
                                                <div className='w-100'>
                                                    <InfoProduct name={p?.name} sku={variant?.sku} productOrder />
                                                    {variant?.name != p?.name && <div className='font-weight-normal text-secondary-custom' >{variant?.name?.replaceAll(' + ', ' - ')}</div>}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <p className='m-0 text-center'><b>{typeof variant.price == 'number' ? formatNumberToCurrency(variant.price) + ' đ' : '--'}</b></p>
                                        </td>
                                        <td className='text-center'>
                                            {variant?.sellable_stock || 0}
                                            {/* {countStockAvailable(variant?.inventories)} */}
                                        </td>
                                        <td>
                                            <div className='d-flex' style={{ borderRadius: 6, border: "1px solid #e5e5ea", width: "fit-content", margin: "0 auto", height: "40px" }}>
                                                <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                                                    onClick={() => {
                                                        onChangeMinBuy(variant, variant.minBuy - 1)
                                                    }}>-</div>
                                                <input type='number' style={{ border: "none", width: "100px", textAlign: "center" }} min={1} className='hide-spin-button'
                                                    value={variant?.minBuy}
                                                    disabled={!!values['isEditButDisable']}
                                                    onChange={(e) => {
                                                        onChangeMinBuy(variant, +e.currentTarget.value)
                                                    }} />
                                                <div style={{ width: "32px", background: "#E9ECEF", textAlign: "center", lineHeight: "40px", cursor: "pointer" }}
                                                    onClick={() => {
                                                        onChangeMinBuy(variant, variant.minBuy + 1)
                                                    }}>+</div>
                                            </div>
                                            <div className='text-primary text-center'>{errors['product-' + variant?.id]}</div>
                                        </td>
                                        <td className='text-center'>
                                            <button style={{ backgroundColor: 'transparent' }}
                                                disabled={!!values['isEditButDisable']}
                                                onClick={(e) => {
                                                    e.preventDefault()
                                                    if (!!values['isEdit']) {
                                                        setShowModalConfirm({ action: 'delete_cond_item', ids: [variant?.id], isAll: false })
                                                        return;
                                                    }
                                                    onDeleteItems([variant?.id])
                                                }}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash-fill cursor-pointer" viewBox="0 0 16 16">
                                                    <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                })
                                }
                            </>
                        })}
                    </tbody>
                </table>

                {showAddProduct && <AddScProductsModal
                    alreadyAdded={alreadyAdded}
                    store_id={showAddProduct}
                    onHide={() => setShowAddProduct(false)}
                    onAddVariants={products => {
                        onAddProducts(products)
                    }}
                />}
                {showImportProduct && <ImportFileScProductModal
                    show={showImportProduct}
                    onHide={(products) => {
                        if (!!products) {
                            mergeData(products, alreadyAdded)
                        }
                        setShowImportProduct(false)
                    }}
                    item_type={item_type}
                    store_id={values?.store?.[0]?.value}
                />}
                {showModalConfirmDeleteCondItem && <ModalConformAction action={showModalConfirmDeleteCondItem} onHide={(e) => {
                    if (e) {
                        if (!!showModalConfirmDeleteCondItem?.isAll)
                            setIds([])
                        onDeleteItems(showModalConfirmDeleteCondItem?.ids)
                    }
                    setShowModalConfirm(null)
                }} />}
            </>
        }

    </div>
}

export default Condition
