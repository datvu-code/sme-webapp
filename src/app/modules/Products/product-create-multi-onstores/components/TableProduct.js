/*
 * Created by duydatpham@gmail.com on 17/03/2022
 * Copyright (c) 2022 duydatpham@gmail.com
 */
import React, { memo, useEffect, useMemo, useState } from "react";

import { FastField, useFormikContext } from "formik";
import handyScroll from 'handy-scroll';
import 'handy-scroll/dist/handy-scroll.css';
import _ from 'lodash';
import { useIntl } from "react-intl";
import { CardBody } from "../../../../../_metronic/_partials/controls";
import { InputVertical } from '../../../../../components/InputNumber';
import { useCreateMultiContext } from '../CreateMultiContext';
import TextAreaDialog from "../dialog/TextAreaDialog";
import { AISuggestionMulti } from "../../../../../components/AISuggestionMulti";
import { DESCRIPTION, DESCRIPTION_EXTEND, DESCRIPTION_HTML, DESCRIPTION_SHORT } from "../../../ProductsStore/constant";
import { TYPE_DES, TYPE_TITLE } from "../../../../../utils/functionAI";
import ImageAndVideo from "../../../ProductsStore/product-sell-info/ImageAndVideo";
import { CHANNEL_FACEBOOK } from "../../../../../constants";

const KEY_DES_SHOPEE = 'description-shopee'
const KEY_DES_LZD = 'description-lzd'
const KEY_DES_TIKTOK = 'description-tiktok'
const KEY_DES_UPBASE = 'description-tiktok'

export default memo(({
    errorMessage,
    setIndexShowImgPopup,
    setIndexShowShippingPopup,
    onShowConfirmPopup,
    setCurrentChannel,
    property,
    productRemoveIndex
}) => {
    const { products, setProducts } = useCreateMultiContext();
    const { values, setValues } = useFormikContext();
    const [isExpand, setIsExpand] = useState([]);

    const { formatMessage } = useIntl()
    useEffect(
        () => {
            handyScroll.mount(document.getElementById('float-hozirontal-scrollbar'));
        }, []
    );

    let channel = products?.length > 0 ? products[0]?.channel : null;
    const [options, setOptions] = useState([
        {
            key: 'sell-info',
            title: formatMessage({ defaultMessage: 'Giá niêm yết và có sẵn' }),
            name: [{ label: formatMessage({ defaultMessage: 'Giá niêm yết' }) }, { label: formatMessage({ defaultMessage: 'Có sẵn' }) }],
            isRequired: true,
            isShow: true,
            width: 150
        }
    ]);

    useEffect(
        () => {
            if (!channel) return;

            setOptions(prevState => {
                return _.filter(
                    [
                        ...prevState,
                        channel?.connector_channel_code === 'shopee' ? {
                            key: KEY_DES_SHOPEE,
                            title: formatMessage({ defaultMessage: 'Mô tả' }),
                            name: [{
                                label: channel?.special_type === 1 ? formatMessage({ defaultMessage: 'Mô tả kèm hình ảnh' }) : formatMessage({ defaultMessage: 'Mô tả' }),
                                type: channel?.special_type == 1 ? [DESCRIPTION_EXTEND] : [DESCRIPTION]
                            }],
                            isRequired: true,
                            isShow: true,
                            width: 200,
                            ai: !!channel?.apply_ai,
                        } : {},
                        channel?.connector_channel_code === 'lazada' ? {
                            key: KEY_DES_LZD,
                            title: formatMessage({ defaultMessage: 'Mô tả' }),
                            name: [{ label: formatMessage({ defaultMessage: 'Mô tả dạng HTML' }), type: [DESCRIPTION_HTML] }, { label: formatMessage({ defaultMessage: 'Mô tả ngắn' }), type: [DESCRIPTION_SHORT] }],
                            isRequired: false,
                            isShow: true,
                            width: 200,
                            ai: !!channel?.apply_ai,
                        } : {},
                        channel?.connector_channel_code === 'tiktok' ? {
                            key: KEY_DES_TIKTOK,
                            title: formatMessage({ defaultMessage: 'Mô tả' }),
                            name: [{ label: formatMessage({ defaultMessage: 'Mô tả dạng HTML' }), type: [DESCRIPTION_HTML] }],
                            isRequired: true,
                            isShow: true,
                            width: 200,
                            ai: !!channel?.apply_ai,
                        } : {},
                        {
                            key: 'properties',
                            title: formatMessage({ defaultMessage: 'Kích thước và cân nặng' }),
                            name: [{ label: formatMessage({ defaultMessage: 'Kích thước và cân nặng' }) }],
                            isRequired: true,
                            isShow: true,
                            width: 180
                        },
                        channel?.connector_channel_code === 'shopee' ? {
                            key: 'channel_logistic',
                            title: formatMessage({ defaultMessage: 'Đơn vị vận chuyển' }),
                            name: [{ label: formatMessage({ defaultMessage: 'Đơn vị vận chuyển' }) }],
                            isRequired: true,
                            isShow: true,
                            width: 150
                        } : {},
                        channel?.connector_channel_code === 'upbase' ? {
                            key: KEY_DES_UPBASE,
                            title: formatMessage({ defaultMessage: 'Mô tả' }),
                            name: [{ label: formatMessage({ defaultMessage: 'Mô tả dạng HTML' }), type: [DESCRIPTION_HTML] }],
                            isRequired: true,
                            isShow: true,
                            width: 150,
                            ai: !!channel?.apply_ai,
                        } : {},
                    ], function (_option) { return !_.isEmpty(_option) }
                )
            });
        }, [channel]
    );

    return (
        <CardBody>
            <div className="row" style={{ flexWrap: 'nowrap' }}>
                <div className="col-2 flex-1">
                    <p>{formatMessage({ defaultMessage: 'Thông tin chỉnh sửa' })}</p>
                </div>
                <div className="col-22" style={{ flex: 1 }}>
                    <div className="row" style={{ flexWrap: 'nowrap' }}>
                        <div style={{ width: '10%' }} className="mb-4 checkbox-inline">
                            <label className="checkbox d-flex" style={{ alignItems: 'flex-start' }}>
                                <input
                                    type="checkbox"
                                    name="tick"
                                    checked={options?.map(_option => _option.isShow)?.every(__option => !!__option)}
                                    onChange={e => {
                                        let checked = e.target.checked;

                                        setOptions(prevState => prevState.map(item => ({
                                            ...item,
                                            isShow: checked
                                        })))
                                    }}
                                />
                                <span></span>{formatMessage({ defaultMessage: 'Tất cả' })}
                            </label>
                        </div>
                        <div style={{ width: '90%' }}>
                            <div className="checkbox-inline">
                                {options?.map(
                                    (_option, index) => (
                                        <div
                                            key={`options-${index}`}
                                            style={{ width: '24%' }}
                                            className="checkbox-inline mr-3 mb-4"
                                        >
                                            <label className="checkbox d-flex" style={{ alignItems: 'flex-start' }}>
                                                <input
                                                    type="checkbox"
                                                    name={`tick-${index}`}
                                                    checked={_option.isShow}
                                                    onChange={e => {
                                                        let checked = e.target.checked;
                                                        setOptions(prevState => prevState.map(item => {
                                                            if (item.key == _option.key) {
                                                                return {
                                                                    ...item,
                                                                    isShow: checked
                                                                }
                                                            }
                                                            return item
                                                        }))
                                                    }}
                                                />
                                                <span></span>{_option.title}
                                            </label>
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div
                id="float-hozirontal-scrollbar"
                style={{
                    boxShadow: "inset -1px 0px 0px #D9D9D9, inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9, inset 0px -1px 0px #D9D9D9",
                    minHeight: 200,
                    borderRadius: 6,
                    marginTop: 20,
                    width: '100%',
                    overflowX: 'scroll'
                }}
            >
                <table className="table table-borderless table-vertical-center fixed mb-0" style={{ tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                    <thead style={{ background: '#f3f8fa' }}>
                        <tr>
                            <th
                                className="text-center"
                                style={{ fontSize: '14px', border: '1px solid #D9D9D9', borderLeft: 'none', borderRight: 'none', width: 150 }}
                            >
                                {formatMessage({ defaultMessage: 'Ảnh & Video' })}<span className="text-primary pl-1">*</span>
                            </th>
                            <th
                                className="text-center"
                                style={{ fontSize: '14px', border: '1px solid #D9D9D9', borderLeft: 'none', borderRight: 'none', width: 300 }}
                            >
                                <div className="d-flex align-items-center">
                                    {formatMessage({ defaultMessage: 'Tên sản phẩm' })}<span className="text-primary pl-1">* </span>
                                    {!!channel?.apply_ai &&
                                        <AISuggestionMulti
                                            products={products}
                                            setValue={(val) => {
                                                const _values = { ...values }
                                                products.forEach((p, idx) => {
                                                    const id = p?.raw?.id;
                                                    if (id in val) _values[`name_${idx}`] = val[id]
                                                })
                                                setValues(_values)
                                            }}
                                            type={TYPE_TITLE}
                                            values={values}
                                            key_value={['name']}
                                        />}
                                </div>
                            </th>
                            <th
                                className="text-center"
                                style={{ fontSize: '14px', border: '1px solid #D9D9D9', borderLeft: 'none', borderRight: 'none', width: 300 }}
                            >
                                SKU<span className="text-primary pl-1">*</span>
                            </th>
                            {options?.map(
                                (_option) => _option.isShow ? <>
                                    {_option.name.map((_title, index) =>
                                        <th
                                            key={`th-${index}`}
                                            className="text-center"
                                            style={{ border: '1px solid #D9D9D9', borderLeft: 'none', borderRight: 'none', width: _option?.width || '' }}
                                        >
                                            <div className="d-flex align-items-center">
                                                {_title.label}{options?.find(ii => ii.name.some(__ => __.label == _title.label))?.isRequired && <span className="text-primary pl-1">* </span>}
                                                {!!_option?.ai &&
                                                    <AISuggestionMulti
                                                        type={TYPE_DES}
                                                        products={products}
                                                        setValue={(val) => {
                                                            const _values = { ...values }
                                                            products.forEach((p, idx) => {
                                                                const id = p?.raw?.id;
                                                                if (id in val) _values[`${_title?.type[0]}_${idx}`] = val[id]
                                                            })
                                                            setValues(_values)
                                                        }}
                                                        values={values}
                                                        key_value={_title?.type}
                                                    />}
                                            </div>
                                        </th>)}
                                </> : <></>
                            )}
                            <th className="text-center" style={{ border: '1px solid #D9D9D9', borderLeft: 'none', width: 150 }}>
                                {formatMessage({ defaultMessage: 'Thao tác' })}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {products?.map((__product, index) => {
                            let existProductRemove = productRemoveIndex?.some(_index => _index === index);
                            if (existProductRemove) return null;
                            const variantFiles = __product?.variantFiles
                            const canExpand = property[index]?.length > 2;
                            const _property = !!property ? property[index]?.slice(0, !canExpand || !isExpand?.some(_indexExpand => _indexExpand == index) ? 2 : property[index]?.length) : []
                            return (
                                <>
                                    {errorMessage?.some(__error => __error?.key == index) && (
                                        <tr>
                                            <td colSpan={5 + options?.filter(_option => !!_option.isShow)?.length}>
                                                <div className='bg-danger text-white py-4 px-4  rounded-sm mb-4' >
                                                    <span>
                                                        {`[${__product?.raw?.name?.length > 20 ? `${__product?.raw?.name?.slice(0, 20)}...` : __product?.raw?.name}]: ${_.capitalize(errorMessage?.find(_err => _err?.key == index)?.title?.join('; '))}`}
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                    <tr
                                        className="borderRight"
                                        key={`tr-${index}`}
                                        style={index != products?.length - 1 && property[index].length == 0 ? { borderBottom: '1px solid #D9D9D9' } : {}}
                                    >
                                        <td style={{ width: 150, verticalAlign: 'top' }}>
                                            <div className="d-flex justify-content-center" >
                                                <img src={__product?.productFiles[0]?.source} style={{ width: 80, height: 80, cursor: 'pointer' }}
                                                    onClick={() => setIndexShowImgPopup(index)}
                                                />
                                                <i className="fa fa-pen icon-sm text-dark ml-2" style={{ cursor: 'pointer' }}
                                                    onClick={() => setIndexShowImgPopup(index)}
                                                ></i>
                                            </div>
                                        </td>
                                        <td style={{ width: 300, verticalAlign: 'initial' }}>
                                            <FastField
                                                name={`name_${index}`}
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: "Tên sản phẩm" })}
                                                label={""}
                                                nameTxt={formatMessage({ defaultMessage: "Tên sản phẩm" })}
                                                required
                                                customFeedbackLabel={' '}
                                                addOnRight={''}
                                            />
                                            <div className="d-flex align-items-center">
                                                <img src={__product?.channel?.logo || ''} style={{ width: 15, height: 15 }} />
                                                <span className="pl-2">{__product?.channel?.label || ''}</span>
                                            </div>
                                        </td>
                                        <td style={{ width: 300, verticalAlign: 'initial' }}>
                                            <div className="text-center">
                                                <div className="d-flex" style={{ flexDirection: 'column' }}>
                                                    <FastField
                                                        name={`sku_${index}`}
                                                        component={InputVertical}
                                                        placeholder="SKU"
                                                        label={""}
                                                        nameTxt={""}
                                                        required
                                                        customFeedbackLabel={' '}
                                                        addOnRight={''}
                                                        decimalScale={2}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        {options?.map((_option, idx) => {
                                            if (!_option.isShow) return <></>;

                                            switch (_option.key) {
                                                case KEY_DES_SHOPEE:
                                                case KEY_DES_LZD:
                                                case KEY_DES_TIKTOK:
                                                case KEY_DES_UPBASE:
                                                    return <>
                                                        {_option.name.map((_title, idx) => {
                                                            return <td key={idx} style={{ width: 150, verticalAlign: 'initial' }}>
                                                                <TextAreaDialog
                                                                    type={_title?.type[0]}
                                                                    placeholder={_title.label}
                                                                    name={`${_title?.type[0]}_${index}`}
                                                                />
                                                            </td>
                                                        })}
                                                    </>
                                                case 'sell-info':
                                                    return (
                                                        <>
                                                            {property[index]?.length == 0 ? (
                                                                <>
                                                                    <td style={{ width: 150, verticalAlign: 'initial' }}>
                                                                        <div className="text-center">
                                                                            <div className="d-flex" style={{ flexDirection: 'column' }}>
                                                                                <FastField
                                                                                    name={`price_${index}`}
                                                                                    component={InputVertical}
                                                                                    placeholder={formatMessage({ defaultMessage: "Giá niêm yết" })}
                                                                                    label={""}
                                                                                    nameTxt={formatMessage({ defaultMessage: "Chỉnh sửa" })}
                                                                                    required
                                                                                    customFeedbackLabel={' '}
                                                                                    addOnRight={'đ'}
                                                                                    type="number"
                                                                                    decimalScale={2}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                    <td style={{ width: 150, verticalAlign: 'initial' }}>
                                                                        <div className="text-center">
                                                                            <div className="d-flex" style={{ flexDirection: 'column' }}>
                                                                                <FastField
                                                                                    name={`stockOnHand_${index}`}
                                                                                    component={InputVertical}
                                                                                    placeholder={formatMessage({ defaultMessage: "Có sẵn" })}
                                                                                    label={""}
                                                                                    nameTxt={formatMessage({ defaultMessage: "Chỉnh sửa" })}
                                                                                    required
                                                                                    customFeedbackLabel={' '}
                                                                                    addOnRight={''}
                                                                                    type="number"
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <td style={{ width: 150, verticalAlign: 'initial' }}></td>
                                                                    <td style={{ width: 150, verticalAlign: 'initial' }}>
                                                                        <div className="text-center">
                                                                            <div className="d-flex" style={{ flexDirection: 'column' }}>
                                                                                {_.reduce(property[index], (_total, __property) => {
                                                                                    let stockOnHandProperty = values[`${__property?.stockOnHand}_${index}`] || 0;
                                                                                    return _total + stockOnHandProperty;
                                                                                }, 0)}
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                </>
                                                            )}
                                                        </>
                                                    );
                                                case 'properties':
                                                    return (
                                                        <>
                                                            <td style={{ width: 180, verticalAlign: 'initial', 'borderLeft': '1px solid #d9d9d9' }}>
                                                                <div className="d-flex" style={{ flexDirection: 'column', alignItems: 'center' }}>
                                                                    <FastField
                                                                        name={`length_${index}`}
                                                                        component={InputVertical}
                                                                        placeholder={formatMessage({ defaultMessage: "Chiều dài" })}
                                                                        label={""}
                                                                        nameTxt={formatMessage({ defaultMessage: "Chỉnh sửa" })}
                                                                        required
                                                                        customFeedbackLabel={' '}
                                                                        prefix={'Dài'}
                                                                        addOnRight={'cm'}
                                                                        type="number"
                                                                        decimalScale={2}
                                                                    />
                                                                    <FastField
                                                                        name={`width_${index}`}
                                                                        component={InputVertical}
                                                                        placeholder={formatMessage({ defaultMessage: "Chiều rộng" })}
                                                                        label={""}
                                                                        nameTxt={formatMessage({ defaultMessage: "Chỉnh sửa" })}
                                                                        required
                                                                        customFeedbackLabel={' '}
                                                                        prefix={'Rộng'}
                                                                        addOnRight={'cm'}
                                                                        type="number"
                                                                        decimalScale={2}
                                                                    />
                                                                    <FastField
                                                                        name={`height_${index}`}
                                                                        component={InputVertical}
                                                                        placeholder={formatMessage({ defaultMessage: "Chiều cao" })}
                                                                        label={""}
                                                                        nameTxt={formatMessage({ defaultMessage: "Chỉnh sửa" })}
                                                                        required
                                                                        customFeedbackLabel={' '}
                                                                        addOnRight={'cm'}
                                                                        prefix={'Cao'}
                                                                        type="number"
                                                                        decimalScale={2}
                                                                    />
                                                                    <FastField
                                                                        name={`weight_${index}`}
                                                                        component={InputVertical}
                                                                        placeholder={formatMessage({ defaultMessage: "Cân nặng" })}
                                                                        label={""}
                                                                        nameTxt={formatMessage({ defaultMessage: "Chỉnh sửa" })}
                                                                        required
                                                                        customFeedbackLabel={' '}
                                                                        prefix={formatMessage({ defaultMessage: 'Cân nặng' })}
                                                                        addOnRight={'g'}
                                                                        type="number"
                                                                        decimalScale={2}
                                                                    />
                                                                </div>
                                                            </td>
                                                        </>
                                                    );
                                                case 'channel_logistic':
                                                    return (
                                                        <td style={{ width: 150, verticalAlign: 'initial' }}>
                                                            <div
                                                                className="text-center"
                                                                style={{ cursor: 'pointer' }}
                                                                onClick={e => {
                                                                    e.preventDefault();
                                                                    setCurrentChannel(__product?.channel);
                                                                    setIndexShowShippingPopup(index);
                                                                }}
                                                            >
                                                                {
                                                                    !__product.logisticChannels || __product.logisticChannels?.length == 0 ? <>
                                                                        <i className="ki ki-plus icon-xs text-primary"></i><span className="ml-2 text-primary">{formatMessage({ defaultMessage: "Thêm" })}</span>
                                                                    </> : <>
                                                                        <span className="">{formatMessage({ defaultMessage: "Chỉnh sửa" })} ({__product.logisticChannels?.length})</span>
                                                                    </>
                                                                }
                                                            </div>
                                                        </td>
                                                    );
                                                default:
                                                    return null;
                                            }
                                        })}
                                        <td style={{ width: 150, verticalAlign: 'initial' }}>
                                            <div className="text-center">
                                                <p
                                                    className="text-primary"
                                                    style={{ cursor: 'pointer' }}
                                                    onClick={() => onShowConfirmPopup(index)}
                                                >
                                                    {formatMessage({ defaultMessage: "Xoá" })}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>

                                    {property[index]?.length > 0 && _property.map((_v, __index) =>
                                        <>
                                            <tr className="borderRight" style={{ borderBottom: __index == _property.length - 1 ? '0.5px solid #D9D9D9' : "none" }} key={__index}>
                                                <td>
                                                    {channel?.connector_channel_code == CHANNEL_FACEBOOK && <ImageAndVideo
                                                        currentChannel={channel?.connector_channel_code}
                                                        setVariantFiles={(code, files) => {
                                                            setProducts(prev => prev?.map(_p => {
                                                                if (_p?.raw?.id == __product?.raw?.id) {
                                                                    return {
                                                                        ..._p,
                                                                        variantFiles: {
                                                                            ..._p?.variantFiles,
                                                                            [code]: files
                                                                        }
                                                                    }
                                                                }
                                                                return _p
                                                            }))
                                                        }}
                                                        variantFiles={variantFiles}
                                                        variantCode={_v?.code} />
                                                    }
                                                </td>
                                                <td style={{ width: 150, verticalAlign: 'initial' }}>
                                                    <div>
                                                        <div className="d-flex" style={{ flexDirection: 'column' }}>
                                                            <p className="mb-2" key={`attribute---${__index}`} style={{ marginBottom: 0, minHeight: 30 }} >{_v.title}</p>
                                                        </div>
                                                    </div>
                                                    <p className='font-weight-normal d-flex'
                                                        style={{ color: 'rgba(0,0,0,0.45)', cursor: 'pointer' }}
                                                        onClick={e => {
                                                            e.preventDefault();

                                                            setIsExpand(prevState => {
                                                                if (prevState?.length == 0 || !prevState.some(__state => __state == index)) {
                                                                    return prevState.concat(index)
                                                                }
                                                                return prevState.filter(__state => __state != index)
                                                            });
                                                        }}
                                                    >
                                                        {(__index == _property.length - 1) && (property[index].length > 2) && (!isExpand?.some(_indexExpand => _indexExpand == index) ? `Xem thêm` : `Thu gọn`)}
                                                    </p>
                                                </td>
                                                <td style={{ width: 300, verticalAlign: 'initial' }}>
                                                    <div className="text-center">
                                                        <div className="d-flex" style={{ flexDirection: 'column' }}>
                                                            <FastField
                                                                name={`${_v.sku}_${index}`}
                                                                component={InputVertical}
                                                                placeholder="Sku"
                                                                label={""}
                                                                nameTxt={""}
                                                                required
                                                                customFeedbackLabel={' '}
                                                                addOnRight={''}
                                                                decimalScale={2}
                                                            />
                                                        </div>
                                                    </div>
                                                </td>
                                                {options?.map((_option, idx) => {
                                                    if (!_option.isShow) return <></>;
                                                    switch (_option.key) {
                                                        case 'sell-info':
                                                            return (
                                                                <>
                                                                    <td style={{ width: 150, verticalAlign: 'initial' }}>
                                                                        <div className="text-center">
                                                                            <div className="d-flex" style={{ flexDirection: 'column' }}>
                                                                                <FastField
                                                                                    name={`${_v.price}_${index}`}
                                                                                    component={InputVertical}
                                                                                    placeholder={formatMessage({ defaultMessage: "Giá niêm yết" })}
                                                                                    label={""}
                                                                                    nameTxt={formatMessage({ defaultMessage: "Chỉnh sửa" })}
                                                                                    required
                                                                                    customFeedbackLabel={' '}
                                                                                    addOnRight={'đ'}
                                                                                    type="number"
                                                                                    decimalScale={2}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                    <td style={{ width: 150, verticalAlign: 'initial' }}>
                                                                        <div className="text-center">
                                                                            <div className="d-flex" style={{ flexDirection: 'column' }}>
                                                                                <FastField
                                                                                    name={`${_v.stockOnHand}_${index}`}
                                                                                    component={InputVertical}
                                                                                    placeholder={formatMessage({ defaultMessage: "Tồn kho" })}
                                                                                    label={""}
                                                                                    nameTxt={formatMessage({ defaultMessage: "Chỉnh sửa" })}
                                                                                    required
                                                                                    customFeedbackLabel={' '}
                                                                                    addOnRight={''}
                                                                                    type="number"
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                </>
                                                            );
                                                        default:
                                                            return (
                                                                <> <td></td></>
                                                            )
                                                    }
                                                })}
                                            </tr>
                                        </>
                                    )}
                                </>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </CardBody >
    )
})