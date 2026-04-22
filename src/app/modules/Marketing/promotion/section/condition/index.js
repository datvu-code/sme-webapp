import { Card, CardBody, Checkbox, InputVertical } from '../../../../../../_metronic/_partials/controls'
import { useIntl } from 'react-intl';
import { Field, useFormikContext } from 'formik';
import React, { useMemo, useState } from 'react';
import { RadioGroup } from '../../../../../../_metronic/_partials/controls/forms/RadioGroup';
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { PROMOTION_SCRIPT, condition_sc_items, condition_sme_items, customer_tag, type_crm } from '../../promotion-script';
import { usePromotionScript } from '../../PromotionScript';
import { ASSIGN, RADIO_TYPE_PRODUCT, TAG, TYPE_SC, TYPE_SME, get_channel_option, get_store_option } from '../../promotion-helper';
import { ConfirmModal } from '../../../../Order/order-gift-giving-rules-create/component/Modals';
import CondSmeProduct from './CondSmeProduct';
import CondScProduct from './CondScProduct';
import CondAddCustomerModal from './CondAddCustomerModal';
import { TinyCloseIcon } from '../../promotion-icon';
import { EditIcon } from '../../../../Order/order-v2/Icon';

const PromotionConditionSection = ({ dataStore }) => {
    const { formatMessage } = useIntl();
    const { setFieldValue, values, errors } = useFormikContext()
    const { scripts } = usePromotionScript()
    const [confirmObj, setConfirmObj] = useState(null);

    const [
        script_cond_product_type_enable,
        script_cond_product_type,
        script_cond_channel_enable,
        script_cond_channel,
        script_cond_store_enable,
        script_cond_store,
        script_cond_min_order_amount_enable,
        script_cond_min_order_amount,
        script_cond_min_product_quantity_enable,
        script_cond_min_product_quantity,
    ] = useMemo(() => {
        return [
            scripts[PROMOTION_SCRIPT.cond_product_type_enable],
            scripts[PROMOTION_SCRIPT.cond_product_type],
            scripts[PROMOTION_SCRIPT.cond_channel_enable],
            scripts[PROMOTION_SCRIPT.cond_channel],
            scripts[PROMOTION_SCRIPT.cond_store_enable],
            scripts[PROMOTION_SCRIPT.cond_store],
            scripts[PROMOTION_SCRIPT.cond_min_order_amount_enable],
            scripts[PROMOTION_SCRIPT.cond_min_order_amount],
            scripts[PROMOTION_SCRIPT.cond_min_product_quantity_enable],
            scripts[PROMOTION_SCRIPT.cond_min_product_quantity],
        ]
    }, [scripts])

    const [channelsActive, optionsStores] = useMemo(() => {
        const channels = dataStore?.op_connector_channels
        const stores = dataStore?.sc_stores
        const channelsActive = channels?.filter(channel => {
            return stores?.some(sa => sa?.connector_channel_code === channel?.code)
        });
        let _optionsChannel = channelsActive?.map(_channel => get_channel_option(_channel)) || [];

        let __optionsStores = stores?.flatMap(_store => {
            const channel = _optionsChannel?.find(cn => cn?.value == _store?.connector_channel_code)
            if (!!channel)
                return get_store_option(_store, channel)
            return null
        })?.filter(s => !!s) || []

        const defaultChannel = { label: formatMessage({ defaultMessage: "Tất cả" }), value: "all", secondaryValue: _optionsChannel?.map(c => c?.value) }
        const defaultStore = { label: formatMessage({ defaultMessage: "Tất cả" }), value: 'all', secondaryValue: __optionsStores?.map(s => s?.value) }
        if (!scripts.isEdit) {
            setFieldValue(script_cond_channel.name, [defaultChannel])
            setFieldValue(script_cond_store.name, [defaultStore])
        }
        return [
            [defaultChannel, ..._optionsChannel],
            [defaultStore, ...__optionsStores]
        ];
    }, [dataStore]);

    const onChangeConfig = (key, value, oldValue) => {
        // nếu đã chọn sàn/shop/hàng hoá điều kiện/quà theo từng sản phẩm thì hiện thông báo
        let hasData = false;
        if (values[script_cond_product_type.name] == TYPE_SC && !!values[condition_sc_items]?.length) hasData = true;
        if (values[script_cond_product_type.name] == TYPE_SME && !!values[condition_sme_items]?.length) hasData = true;

        if (hasData) {
            setConfirmObj({ key, value, oldValue })
        }
        else {
            if (key != script_cond_channel.name && key != script_cond_store.name && key != script_cond_channel_enable.name && key != script_cond_store_enable.name) setFieldValue(script_cond_channel.name, [])
            if (key != script_cond_store.name && key != script_cond_channel_enable.name && key != script_cond_store_enable.name) setFieldValue(script_cond_store.name, [])
            if (key == script_cond_channel_enable.name) setFieldValue(script_cond_store_enable.name, false)
            setFieldValue(key, value);
        }
    }

    const onConfirmChange = (cfobj) => {
        if (cfobj.key != script_cond_channel.name && cfobj.key != script_cond_store.name && cfobj.key != script_cond_channel_enable.name && cfobj.key != script_cond_store_enable.name) setFieldValue(script_cond_channel.name, [])
        if (cfobj.key != script_cond_store.name && cfobj.key != script_cond_channel_enable.name && cfobj.key != script_cond_store_enable.name) setFieldValue(script_cond_store.name, [])
        if (cfobj.key == script_cond_channel_enable.name) setFieldValue(script_cond_store_enable.name, false)
        setFieldValue(cfobj.key, cfobj.value)
        setFieldValue(condition_sc_items, [])
        setFieldValue(condition_sme_items, [])
    }

    return (
        <Card>
            <CardBody>
                <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                    {formatMessage({ defaultMessage: "ĐIỀU KIỆN" })}
                </h3>
                <ItemCondition zIndex={10}
                    label={script_cond_product_type_enable.label}
                    enableField={<Checkbox
                        isSelected={values[script_cond_product_type_enable.name]}
                        onChange={(e) => {
                            setFieldValue(script_cond_product_type_enable.name, e.target.checked)
                        }}
                        disabled={script_cond_product_type_enable.disable}
                    />}
                    field={<Field name={script_cond_product_type.name}
                        component={RadioGroup}
                        className="mt-1"
                        value={values[script_cond_product_type.name]}
                        customFeedbackLabel={" "}
                        options={RADIO_TYPE_PRODUCT}
                        disabled={!values[script_cond_product_type_enable.name] || script_cond_product_type.disable}
                        onChangeOption={(value) => {
                            onChangeConfig(script_cond_product_type.name, value, values[script_cond_product_type.name])
                        }}
                    />}
                />
                <ItemCondition zIndex={9}
                    showErrorMsg
                    label={script_cond_channel_enable.label}
                    enableField={<Checkbox
                        isSelected={values[script_cond_channel_enable.name]}
                        onChange={(e) => {
                            onChangeConfig(script_cond_channel_enable.name, e.target.checked, values[script_cond_channel_enable.name])
                        }}
                        disabled={script_cond_channel_enable.disable}
                    />}
                    field={<Field
                        name={script_cond_channel.name}
                        component={ReSelectVertical}
                        isRequiredMaxOptions
                        style={{ marginBottom: 0 }}
                        placeholder={script_cond_channel.placeholder}
                        isDisabled={!values[script_cond_channel_enable.name] || script_cond_channel.disable}
                        value={values[script_cond_channel.name]}
                        customFeedbackLabel={' '}
                        formatOptionLabel={(option, idx) => {
                            return <div key={idx}>
                                {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                {option.label}
                            </div>
                        }}
                        options={values[script_cond_channel.name]?.some(c => c?.value == "all") ? [] : channelsActive.filter(c => {
                            if (c.value == 'all' && values[script_cond_product_type.name] == TYPE_SC) return false
                            return true
                        })}
                        onChanged={_values => {
                            if (values[script_cond_product_type.name] == TYPE_SME) {
                                const indexOfAllOption = _values?.findIndex(v => v.value == "all")
                                if (indexOfAllOption > 0) {
                                    // chọn thêm all => thanh select lúc này chỉ hiện label all và list option trống, giữ nguyên store
                                    setFieldValue(script_cond_channel.name, [{ label: formatMessage({ defaultMessage: "Tất cả" }), value: 'all' }])
                                }
                                else {
                                    //
                                    const _store = values?.[script_cond_store.name] ?? [];
                                    const storesSelected = _store?.filter(s => _values?.some(c => c?.value == s?.channel));
                                    setFieldValue(script_cond_store.name, storesSelected)
                                    setFieldValue(script_cond_channel.name, _values)
                                }
                            }
                            if (values[script_cond_product_type.name] == TYPE_SC) {
                                if (!_values) {
                                    onChangeConfig(script_cond_channel.name, [], values[script_cond_channel.name]);
                                }
                                else {
                                    const val = _values[_values.length - 1];
                                    onChangeConfig(script_cond_channel.name, [val], values[script_cond_channel.name]);
                                }
                            }
                        }}
                        isMulti
                    />}
                />
                <ItemCondition zIndex={8}
                    showErrorMsg
                    label={script_cond_store_enable.label}
                    enableField={<Checkbox
                        isSelected={values[script_cond_store_enable.name]}
                        onChange={(e) => {
                            onChangeConfig(script_cond_store_enable.name, e.target.checked, values[script_cond_store_enable.name])
                        }}
                        disabled={script_cond_store_enable.disable}
                    />}
                    field={<Field
                        name={script_cond_store.name}
                        component={ReSelectVertical}
                        isRequiredMaxOptions
                        style={{ marginBottom: 0 }}
                        placeholder={script_cond_store.placeholder}
                        customFeedbackLabel={' '}
                        isMulti
                        options={optionsStores?.filter(s => {
                            if (s.value == 'all' && values[script_cond_product_type.name] == TYPE_SC) return false
                            if (values?.[script_cond_store.name]?.some(c => c?.value == "all")) return false
                            if (!!values[script_cond_channel_enable.name] && !values[script_cond_channel.name]?.length) return false // có check channel nhưng không chọn channel thì sẽ không có option store để chọn
                            if (!values[script_cond_channel.name]?.length || !values[script_cond_channel_enable.name] || values[script_cond_channel.name]?.some(c => c?.value == 'all')) return true; // nếu chưa chọn sàn nào hoặc không checkbox chọn sàn thì hiện hết option
                            return values[script_cond_channel.name]?.some(c => c?.value == s?.channel) // chỉ lấy store theo sàn
                        })}
                        onChanged={_values => {
                            if (values[script_cond_product_type.name] == TYPE_SME) {
                                const indexOfAllOption = _values?.findIndex(v => v.value == "all")
                                if (indexOfAllOption == 0 && _values?.length > 1) {
                                    setFieldValue(script_cond_store.name, _values?.filter(c => c?.value != "all"))
                                }
                                else if (indexOfAllOption > 0) {
                                    setFieldValue(script_cond_store.name, [{ label: formatMessage({ defaultMessage: "Tất cả" }), value: 'all' }])
                                }
                                else {
                                    setFieldValue(script_cond_store.name, _values)
                                }
                            }
                            if (values[script_cond_product_type.name] == TYPE_SC) {
                                if (!_values) {
                                    onChangeConfig(script_cond_store.name, [], values?.[script_cond_store.name]);
                                }
                                else {
                                    const val = _values[_values.length - 1];
                                    onChangeConfig(script_cond_store.name, [val], values?.[script_cond_store.name]);
                                }
                            }
                        }}
                        isDisabled={!values[script_cond_store_enable.name] || script_cond_store.disable}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div>
                                {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                {option.label}
                            </div>
                        }}
                    />}
                />
                <CustomerItemUnit />
                <ItemCondition zIndex={7}
                    showErrorMsg
                    label={script_cond_min_order_amount_enable.label}
                    enableField={<Checkbox
                        isSelected={values[script_cond_min_order_amount_enable.name]}
                        onChange={(e) => {
                            setFieldValue(script_cond_min_order_amount_enable.name, e.target.checked)
                        }}
                        disabled={script_cond_min_order_amount_enable.disable}
                    />}
                    field={<Field
                        name={script_cond_min_order_amount.name}
                        component={InputVertical}
                        placeholder={script_cond_min_order_amount.placeholder}
                        type="number"
                        customFeedbackLabel={' '}
                        addOnRight="đ"
                        disabled={!values[script_cond_min_order_amount_enable.name] || script_cond_min_order_amount_enable.disable}
                    />}
                />
                <ItemCondition
                    showErrorMsg
                    label={script_cond_min_product_quantity_enable.label}
                    enableField={<Checkbox
                        isSelected={values[script_cond_min_product_quantity_enable.name]}
                        onChange={(e) => {
                            setFieldValue(script_cond_min_product_quantity_enable.name, e.target.checked)
                        }}
                        disabled={script_cond_min_product_quantity_enable.disable}
                    />}
                    field={<Field
                        name={script_cond_min_product_quantity.name}
                        component={InputVertical}
                        placeholder={script_cond_min_product_quantity.placeholder}
                        type="number"
                        customFeedbackLabel={' '}
                        disabled={!values[script_cond_min_product_quantity_enable.name] || script_cond_min_product_quantity_enable.disable}
                    />}
                />
                {values[script_cond_product_type.name] == TYPE_SME && <CondSmeProduct dataStore={dataStore} />}
                {values[script_cond_product_type.name] == TYPE_SC && <CondScProduct dataStore={dataStore} />}
                {confirmObj && <ConfirmModal show={!!confirmObj} onHide={(cf) => {
                    if (cf) {
                        onConfirmChange(confirmObj)
                    }
                    else {
                        setFieldValue(confirmObj.key, confirmObj.oldValue)
                    }
                    setConfirmObj(null)
                }} />}
            </CardBody>
        </Card>
    )
}

const ItemCondition = ({ enableField, field, label, zIndex, expand }) => {
    return <div className="row pb-2 m-0" style={{ minHeight: "66px" }}>
        <div className="col-2 d-flex align-items-center" style={{ paddingBottom: 20, height: "fit-content" }}>
            {enableField}
            {label}
        </div>
        <div className='col-10' style={{ zIndex }}>
            <div style={{ width: "300px" }}>{field}</div>
            {!!expand && <div>{expand}</div>}
        </div>
    </div>
}

const CustomerItemUnit = () => {
    const { formatMessage } = useIntl();
    const { setFieldValue, values } = useFormikContext()
    const { scripts } = usePromotionScript()
    const [showAddCustomer, setShowAddCustomer] = useState(false)
    const [
        script_cond_crm_customer_enable,
        script_cond_crm_customer,
    ] = useMemo(() => {
        return [
            scripts[PROMOTION_SCRIPT.cond_crm_customer_enable],
            scripts[PROMOTION_SCRIPT.cond_crm_customer],
        ]
    }, [scripts])

    const customer_data = useMemo(() => {
        return values[script_cond_crm_customer.name] || []
    }, [values[script_cond_crm_customer.name]])

    const disableCrm = !values[script_cond_crm_customer_enable.name] || !!scripts.isEditButDisable
    return <>
        <ItemCondition
            label={script_cond_crm_customer_enable.label}
            enableField={<Checkbox
                isSelected={values[script_cond_crm_customer_enable.name]}
                onChange={(e) => {
                    setFieldValue(script_cond_crm_customer_enable.name, e.target.checked)
                }}
                disabled={script_cond_crm_customer_enable.disable}
            />}
            field={disableCrm ? <></> : <div
                className={`${!!customer_data.length ? "" : "text-primary"} cursor-pointer mt-1`}
                style={{ width: "fit-content" }}
                onClick={() => {
                    setShowAddCustomer(true)
                }}>
                {!!customer_data.length ? <EditIcon /> : formatMessage({ defaultMessage: "Chọn khách hàng" })}
            </div>}
            expand={!values[script_cond_crm_customer_enable.name] ? <></> :
                <div className='d-flex mt-1' style={{ flexWrap: "wrap" }}>
                    {customer_data.map((c, idx) => {
                        return <div className='mr-2 d-flex align-items-center pl-2 mb-2' style={{ borderRadius: "2px", background: "#e6e6e6" }}>
                            <div className='line-clamp-single' style={{ maxWidth: "220px" }}>{c?.[customer_tag]}</div>
                            <div className='d-flex p-1 cursor-pointer' onClick={() => {
                                if (disableCrm) return;
                                setFieldValue(script_cond_crm_customer.name, customer_data.filter(_ => _?.id != c?.id))
                            }}><TinyCloseIcon /></div>
                        </div>
                    })}
                </div>}
        />
        {showAddCustomer &&
            <CondAddCustomerModal
                show={showAddCustomer}
                onHide={(tab = '', listCustomer = [], listTag = []) => {
                    if (!!tab) {
                        let __ = [];
                        if (tab == ASSIGN) {
                            __ = listCustomer
                        } else if (tab == TAG) {
                            __ = listTag
                        }
                        setFieldValue(type_crm, tab)
                        setFieldValue(script_cond_crm_customer.name, __)
                    }
                    setShowAddCustomer(false);
                }}
                tab={values[type_crm] || ASSIGN}
                customer_data={customer_data}
            />}
    </>
}
export default PromotionConditionSection