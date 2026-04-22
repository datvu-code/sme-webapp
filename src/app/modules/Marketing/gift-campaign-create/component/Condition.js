import { Field, useFormikContext } from 'formik';
import React, { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import makeAnimated from 'react-select/animated';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { Card, CardBody, Checkbox, InputVertical } from '../../../../../_metronic/_partials/controls';
import { InfoIcon, EditIcon } from '../../../Order/order-v2/Icon';
import { GIFT_APPLY_MODE_OPTIONS, TYPE_SC, TYPE_SME } from '../constant';
import MainSmeProduct from './MainSmeProduct';
import MainScProduct from './MainScProduct';
import { useGiftCampaignScript } from '../GiftCampaignScript';
import { SCRIPT_GIFT_CAMPAIGN, customer_tag, type_crm, ASSIGN, TAG } from '../scripts';
import { ConfirmModal } from '../modal/Modals';
import AddCustomerModal from '../modal/AddCustomerModal';
import { hasGiftCampaignSelectedData, resetGiftCampaignSelections, clearGiftCampaignChannelsAndStores } from '../helper';

const Condition = ({ dataStore }) => {
    const { formatMessage } = useIntl()
    const animatedComponents = makeAnimated();
    const { setFieldValue, values } = useFormikContext()
    const [confirmObj, setConfirmObj] = useState(null);
    const { scripts } = useGiftCampaignScript();
    const itemType = values[SCRIPT_GIFT_CAMPAIGN.item_by_type];
    const resolvedItemType = itemType || TYPE_SME;
    const isSmeProductType = resolvedItemType == TYPE_SME;
    const isScProductType = resolvedItemType == TYPE_SC;

    const [
        script_channel,
        script_store,
        script_check_product,
        script_radio_single_1,
        script_gifts,
        script_check_channel,
        script_check_store,
        script_check_minPrice,
        script_check_minProductQuantity,
        script_minPrice,
        script_minProductQuantity,
    ] = useMemo(() => {
        return [
            scripts[SCRIPT_GIFT_CAMPAIGN.channel],
            scripts[SCRIPT_GIFT_CAMPAIGN.store],
            scripts[SCRIPT_GIFT_CAMPAIGN.check_product],
            scripts[SCRIPT_GIFT_CAMPAIGN.radio_single_1],
            scripts[SCRIPT_GIFT_CAMPAIGN.gifts],
            scripts[SCRIPT_GIFT_CAMPAIGN.check_channel],
            scripts[SCRIPT_GIFT_CAMPAIGN.check_store],
            scripts[SCRIPT_GIFT_CAMPAIGN.check_minPrice],
            scripts[SCRIPT_GIFT_CAMPAIGN.check_minProductQuantity],
            scripts[SCRIPT_GIFT_CAMPAIGN.minPrice],
            scripts[SCRIPT_GIFT_CAMPAIGN.minProductQuantity],
        ];
    }, [scripts]);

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
            setFieldValue(script_channel.name, [defaultChannel])
            setFieldValue(script_store.name, [defaultStore])
        }
        return [
            [defaultChannel, ..._optionsChannel],
            [defaultStore, ...__optionsStores]
        ];
    }, [dataStore]);

    const clearChannelStoreByKey = (targetKey) => {
        const shouldClearChannel =
            targetKey != script_channel.name &&
            targetKey != script_store.name &&
            targetKey != script_check_channel.name &&
            targetKey != script_check_store.name;

        const shouldClearStore =
            targetKey != script_store.name &&
            targetKey != script_check_channel.name &&
            targetKey != script_check_store.name;

        if (shouldClearChannel || shouldClearStore) {
            clearGiftCampaignChannelsAndStores(setFieldValue, {
                channelFieldName: script_channel.name,
                storeFieldName: script_store.name,
                clearChannel: shouldClearChannel,
                clearStore: shouldClearStore,
            });
        }

        if (targetKey == script_check_channel.name) {
            setFieldValue(script_check_store.name, false);
        }
    };

    const onChangeConfig = (key, value, oldValue) => {
        const hasData = hasGiftCampaignSelectedData(values);

        if (hasData) {
            setConfirmObj({ key, value, oldValue })
        }
        else {
            clearChannelStoreByKey(key);
            setFieldValue(key, value);
        }
    }

    const onConfirmChange = (cfobj) => {
        clearChannelStoreByKey(cfobj.key)
        setFieldValue(cfobj.key, cfobj.value)
        resetGiftCampaignSelections(setFieldValue)
    }

    return (
        <Card>
            <CardBody>
                <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                    {formatMessage({ defaultMessage: "ĐIỀU KIỆN", })}
                </h3>

                <div className="row pb-4 align-items-center">
                    <div className="col-2 d-flex align-items-center">
                        <Checkbox
                            isSelected={values?.check_channel}
                            onChange={(e) => {
                                onChangeConfig(
                                    script_check_channel.name,
                                    e.target.checked,
                                    values?.[script_check_channel.name]
                                )
                            }}
                            disabled={!!values['isEditButDisable'] || script_check_channel.disable}
                        />
                        {script_check_channel.label}
                    </div>
                    <div className='col-3' style={{ zIndex: 6 }}>
                        {isSmeProductType &&
                            <Field
                                name={script_channel.name}
                                component={ReSelectVertical}
                                style={{ marginBottom: 0 }}
                                placeholder={script_channel.placeholder}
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
                                        setFieldValue(script_channel.name, [{ label: formatMessage({ defaultMessage: "Tất cả" }), value: 'all' }])
                                    }
                                    else {
                                        // clear
                                        const _store = values?.store ?? [];
                                        const storesSelected = _store?.filter(s => _values?.some(c => c?.value == s?.channel));
                                        setFieldValue(script_store.name, storesSelected)
                                        setFieldValue(script_channel.name, _values)
                                    }
                                }}
                                isDisabled={script_check_channel.disable || !values?.[script_check_channel.name] || !!values['isEditButDisable']}
                                value={values[script_channel.name]}
                                customFeedbackLabel={' '}
                                options={values[script_channel.name]?.some(c => c?.value == "all") ? [] : channelsActive}
                                required={script_channel.required}
                                isMulti
                                formatOptionLabel={(option, idx) => {
                                    return <div key={idx}>
                                        {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                        {option.label}
                                    </div>
                                }}
                            />}
                        {isScProductType &&
                            <Field
                                name={script_channel.name}
                                component={ReSelectVertical}
                                style={{ marginBottom: 0 }}
                                placeholder={script_channel.placeholder}
                                components={animatedComponents}
                                onChanged={_values => {
                                    if (!_values) {
                                        onChangeConfig(script_channel.name, [], values[script_channel.name]);
                                    }
                                    else {
                                        const val = _values[_values.length - 1];
                                        onChangeConfig(script_channel.name, [val], values[script_channel.name]);
                                    }
                                    // setFieldValue('store', [])
                                }}
                                isDisabled={!values?.check_channel || !!values['isEditButDisable'] || script_check_channel.disable}
                                value={values[script_channel.name]}
                                customFeedbackLabel={' '}
                                options={channelsActive.filter(_ => _?.value != "all")}
                                required={script_channel.required}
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
                            isSelected={values?.[script_check_store.name]}
                            onChange={(e) => {
                                onChangeConfig(
                                    script_check_store.name,
                                    e.target.checked,
                                    values?.[script_check_store.name]
                                )
                            }}
                            disabled={!!values['isEditButDisable'] || script_check_store.disable}
                        />
                        {script_check_store.label}

                    </div>
                    <div className='col-3 z-5'>
                        {isSmeProductType && <Field
                            name={script_store.name}
                            component={ReSelectVertical}
                            style={{ marginBottom: 0 }}
                            placeholder={script_store.placeholder}
                            components={animatedComponents}
                            value={values[script_store.name]}
                            customFeedbackLabel={' '}
                            isMulti
                            options={optionsStores?.filter(s => {
                                if (values[script_store.name]?.some(c => c?.value == "all")) return false
                                if (!!values[script_check_channel.name] && !values[script_channel.name]?.length) return false // có check channel nhưng không chọn channel thì sẽ không có option store để chọn
                                if (!values[script_channel.name]?.length || !values[script_check_channel.name] || values[script_channel.name]?.some(c => c?.value == 'all')) return true; // nếu chưa chọn sàn nào hoặc không checkbox chọn sàn thì hiện hết option
                                return values[script_channel.name]?.some(c => c?.value == s?.channel) // chỉ lấy store theo sàn
                            })}
                            onChanged={values => {
                                const indexOfAllOption = values?.findIndex(v => v.value == "all")
                                if (indexOfAllOption == 0 && values?.length > 1) {
                                    setFieldValue(script_store.name, values?.filter(c => c?.value != "all"))
                                }
                                else if (indexOfAllOption > 0) {
                                    setFieldValue(script_store.name, [{ label: formatMessage({ defaultMessage: "Tất cả" }), value: 'all' }])
                                }
                                else {
                                    setFieldValue(script_store.name, values)
                                }
                            }}
                            required={script_store.required}
                            isDisabled={script_check_store.disable || !values?.[script_check_store.name] || !!values['isEditButDisable']}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>
                                    {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                    {option.label}
                                </div>
                            }}
                        />}
                        {isScProductType && <Field
                            name={script_store.name}
                            component={ReSelectVertical}
                            style={{ marginBottom: 0 }}
                            placeholder={script_store.placeholder}
                            components={animatedComponents}
                            value={values[script_store.name]}
                            customFeedbackLabel={' '}
                            isMulti
                            options={optionsStores?.filter(s => {
                                if (s.value == 'all') return false
                                if (values[script_store.name]?.some(c => c?.value == "all")) return false
                                if (!!values[script_check_channel.name] && !values[script_channel.name]?.length) return false // có check channel nhưng không chọn channel thì sẽ không có option store để chọn
                                if (!values[script_channel.name]?.length || !values[script_check_channel.name] || values[script_channel.name]?.some(c => c?.value == 'all')) return true; // nếu chưa chọn sàn nào hoặc không checkbox chọn sàn thì hiện hết option
                                return values[script_channel.name]?.some(c => c?.value == s?.channel) // chỉ lấy store theo sàn
                            })}
                            onChanged={_values => {
                                if (!_values) {
                                    onChangeConfig(script_store.name, [], values[script_store.name]);
                                }
                                else {
                                    const val = _values[_values.length - 1];
                                    onChangeConfig(script_store.name, [val], values[script_store.name]);
                                }
                            }}
                            required={script_store.required}
                            isDisabled={script_check_store.disable || !values?.[script_check_store.name] || !!values['isEditButDisable']}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>
                                    {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                    {option.label}
                                </div>
                            }}
                        />}
                    </div>
                </div>

                <div className="row py-4 mb-4 align-items-center">
                    <div className="col-2 d-flex align-items-center">
                        <Checkbox
                            isSelected={values?.[script_check_minPrice.name]}
                            onChange={(e) => {
                                setFieldValue(script_check_minPrice.name, e.target.checked)
                            }}
                            disabled={!!values['isEditButDisable'] || script_check_minPrice.disable}
                        />
                        {script_check_minPrice.label}
                        <InfoIcon text={formatMessage({ defaultMessage: "Tổng tiền hàng thực tế sau khi trừ chiết khấu của shop và sàn." })} />
                    </div>
                    <div className='col-3'>
                        <Field
                            name={script_minPrice.name}
                            component={InputVertical}
                            placeholder={script_minPrice.placeholder}
                            required={script_minPrice.required}
                            type="number"
                            customFeedbackLabel={' '}
                            addOnRight="đ"
                            disabled={script_check_minPrice.disable || !values?.[script_check_minPrice.name] || !!values['isEditButDisable']}
                        />
                    </div>
                </div>

                <CustomerItemUnit />

                {/* Số lượng tối thiểu */}
                <div className="row py-4 mb-4 align-items-center">
                    <div className="col-2 d-flex align-items-center">
                        <Checkbox
                            isSelected={values?.[script_check_minProductQuantity.name]}
                            onChange={(e) => {
                                setFieldValue(script_check_minProductQuantity.name, e.target.checked)
                            }}
                            disabled={!!values['isEditButDisable'] || script_check_minProductQuantity.disable}
                        />
                        {script_check_minProductQuantity.label}
                        <InfoIcon text={formatMessage({ defaultMessage: "Tổng số lượng sản phẩm chính khách đặt (không tính quà tặng)." })} />
                    </div>
                    <div className='col-3'>
                        <Field
                            name={script_minProductQuantity.name}
                            component={InputVertical}
                            placeholder={script_minProductQuantity.placeholder}
                            customFeedbackLabel={' '}
                            type='number'
                            disabled={script_check_minProductQuantity.disable || !values?.[script_check_minProductQuantity.name] || !!values['isEditButDisable']}
                        />
                    </div>
                </div>

                <div className="row py-4 mb-4 align-items-center">
                    <div className="col-2 d-flex align-items-center">
                        <Checkbox
                            isSelected={values?.[script_check_product.name]}
                            onChange={(e) => {
                                setFieldValue(script_check_product.name, e.target.checked)
                                if (!e.target.checked) {
                                    if (values[script_radio_single_1.name] == GIFT_APPLY_MODE_OPTIONS[1].value) {
                                        setFieldValue(script_radio_single_1.name, GIFT_APPLY_MODE_OPTIONS[0].value)
                                        setFieldValue(script_gifts.name, {})
                                    }
                                }
                            }}
                            disabled={!!values['isEditButDisable'] || script_check_product.disable}
                        />
                        {script_check_product.label}
                    </div>
                </div>
                {isSmeProductType && values[script_check_product.name] && <MainSmeProduct dataStore={dataStore} />}
                {isScProductType && values[script_check_product.name] && <MainScProduct />}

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

const TinyCloseIcon = () => (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 3L3 9M3 3L9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const CustomerItemUnit = () => {
    const { formatMessage } = useIntl();
    const { setFieldValue, values } = useFormikContext()
    const { scripts } = useGiftCampaignScript()
    const [showAddCustomer, setShowAddCustomer] = useState(false)
    const [
        script_check_crm_customer,
        script_crm_customer,
    ] = useMemo(() => {
        return [
            scripts[SCRIPT_GIFT_CAMPAIGN.check_crm_customer],
            scripts[SCRIPT_GIFT_CAMPAIGN.crm_customer],
        ]
    }, [scripts])

    const customer_data = useMemo(() => {
        return values[script_crm_customer.name] || []
    }, [values[script_crm_customer.name]])

    const disableCrm = !values[script_check_crm_customer.name] || !!scripts.isEditButDisable || script_check_crm_customer.disable
    return <>
        <div className="row py-4 mb-4 align-items-center">
            <div className="col-2 d-flex align-items-center">
                <Checkbox
                    isSelected={values[script_check_crm_customer.name]}
                    onChange={(e) => {
                        setFieldValue(script_check_crm_customer.name, e.target.checked)
                    }}
                    disabled={script_check_crm_customer.disable || !!values['isEditButDisable']}
                />
                {script_check_crm_customer.label}
            </div>
            <div className='col-3'>
                {disableCrm ? <></> : <div
                    className={`${!!customer_data.length ? "" : "text-primary"} cursor-pointer mt-1`}
                    style={{ width: "fit-content" }}
                    onClick={() => {
                        setShowAddCustomer(true)
                    }}>
                    {!!customer_data.length ? <EditIcon /> : formatMessage({ defaultMessage: "Chọn khách hàng" })}
                </div>}
                {!values[script_check_crm_customer.name] ? <></> :
                    <div className='d-flex mt-1' style={{ flexWrap: "wrap" }}>
                        {customer_data.map((c, idx) => {
                            const displayLabel = c?.[customer_tag] || c?.id;
                            return <div key={idx} className='mr-2 d-flex align-items-center pl-2 mb-2' style={{ borderRadius: "2px", background: "#e6e6e6" }}>
                                <div className='line-clamp-single' style={{ maxWidth: "220px" }}>{displayLabel}</div>
                                <div className='d-flex p-1 cursor-pointer' onClick={() => {
                                    if (disableCrm) return;
                                    setFieldValue(script_crm_customer.name, customer_data.filter(_ => _?.id != c?.id))
                                }}><TinyCloseIcon /></div>
                            </div>
                        })}
                    </div>}
            </div>
        </div>
        {showAddCustomer &&
            <AddCustomerModal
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
                        setFieldValue(script_crm_customer.name, __)
                    }
                    setShowAddCustomer(false);
                }}
                customer_data={customer_data}
                tab={values[type_crm] || ASSIGN}
            />
        }
    </>
}

export default Condition
