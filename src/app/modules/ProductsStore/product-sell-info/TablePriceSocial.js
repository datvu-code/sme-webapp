/*
 * Created by duydatpham@gmail.com on 08/06/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */

import { Field, useFormikContext } from "formik";
import _ from "lodash";
import React, { memo, useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { useSelector } from "react-redux";
import { useToasts } from 'react-toast-notifications';
import { InputVertical } from "../../../../_metronic/_partials/controls";
import { Switch } from "../../../../_metronic/_partials/controls/forms/Switch";
import { createSKUVariant, formatNumberToCurrency, getMaxLengthSKU } from "../../../../utils";
import { useProductsUIContext } from "../ProductsUIContext";
import ModalVariantStockOnHand from "./dialogs/ModalVariantStockOnHand";
import ImageAndVideo from "./ImageAndVideo";

const TablePriceSocial = ({ disableActions, currentChannel }) => {
    const { formatMessage } = useIntl();
    const {
        attributesSelected,
        variants,
        scWarehouses,
        variantFiles,
        setVariantFiles
    } = useProductsUIContext();
    const { addToast } = useToasts();
    const { setFieldValue, values } = useFormikContext();
    const [currentCodesVariant, setCurrentCodesVariant] = useState(null);
    const user = useSelector((state) => state.auth.user);
    // trong variant có files {images: [...], videos: [...]}
    const _filterAttributeSelected = useMemo(() => {
        return attributesSelected.filter(_att => !_att.isInactive).sort((a, b) => a.id - b.id)
    }, [attributesSelected]);

    return (
        <div className="table-responsive mt-10">
            <table className="table product-list table-head-custom table-head-bg  table-borderless  table-vertical-center fixed" style={{ tableLayout: 'fixed', borderRight: '1px solid transparent' }}>
                <thead>
                    <tr className="text-left text-uppercase" >
                        {_filterAttributeSelected.map(_attribute => {
                            return (
                                <th key={`header--${_attribute.id}`} >
                                    <span className="text-dark-75" style={{ fontSize: '13px' }}>{_attribute.display_name}</span>
                                </th>
                            )
                        })}
                        <th width='20%'>
                            <p className="text-dark-75 mb-0" style={{ fontSize: '13px' }}><FormattedMessage defaultMessage="SKU" /><span style={{ color: 'red' }} >*</span></p>
                            {!variants.every(variant => values[`variant-${variant.code}-sku`]) ? <a href="#" style={{ textTransform: 'none', cursor: disableActions ? 'not-allowed' : '', fontSize: '13px' }}
                                onClick={e => {
                                    e.preventDefault()

                                    if (disableActions) return;
                                    if (!values.name) {
                                        addToast(formatMessage({ defaultMessage: 'Vui lòng nhập tên sản phẩm' }), { appearance: 'warning' });
                                        return;
                                    }
                                    if (variants.some(_variant => _variant.names.some(__ => __?.trim()?.length == 0))) {
                                        addToast(formatMessage({ defaultMessage: 'Vui lòng nhập tên phân loại con' }), { appearance: 'warning' });
                                        return;
                                    }
                                    variants.forEach(_variant => {
                                        setFieldValue(`variant-${_variant.code}-sku`, createSKUVariant(user?.sme_id, values.name, null, _variant.namesGenSku), false)
                                        setFieldValue(`variant-sku_boolean`, {})
                                    })
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Tự động tạo' })}
                            </a> : null}
                        </th>
                        <th width='13%'><span className="text-dark-75" style={{ fontSize: '13px' }}> {formatMessage({ defaultMessage: 'Giá niêm yết' })}</span><span style={{ color: 'red' }} >*</span></th>
                        <th width='12%'><span className="text-dark-75" style={{ fontSize: '13px' }}> {formatMessage({ defaultMessage: 'Giá bán tối thiểu' })}</span><span style={{ color: 'red' }} >*</span></th>
                        <th className="text-center" width='10%'>
                            <p className="text-dark-75 mb-0" style={{ fontSize: '13px' }}>{formatMessage({ defaultMessage: 'Có sẵn' })}<span style={{ color: 'red' }} >*</span></p>
                        </th>
                        <th width='15%'><span className="text-dark-75" style={{ fontSize: '13px' }}> {formatMessage({ defaultMessage: 'Ảnh, video, sản phẩm' })}</span><span style={{ color: 'red' }} >*</span></th>
                        <th width='10%' style={{ fontSize: 14 }}><span className="text-dark-75" style={{ fontSize: '13px' }}>{formatMessage({ defaultMessage: `Hiển thị sản phẩm` })}</span></th>
                    </tr>
                </thead>
                <tbody>
                    {variants.map(_row => {
                        const totalStockOnHand = _.sum(scWarehouses?.map(wh => values[`variant-${_row?.code}-${wh?.value}-stockOnHand`] || 0))
                        return (
                            <tr key={`row-table-${_row.code}`} style={{ borderBottom: '1px solid #F0F0F0', }} >
                                {_row.names.map((_text, index) => {
                                    if (!!_row.rowSpans) {
                                        if (_text == null) {
                                            return null
                                        }
                                        return (
                                            <td key={`row-table-${_row.code}--${index}`} rowSpan={_row.rowSpans[index]} style={{ borderLeft: '1px solid #F0F0F0' }} >
                                                <span className="text-muted font-weight-bold">
                                                    {_text}
                                                </span>
                                            </td>
                                        )
                                    }
                                    return (
                                        <td key={`row-table-${_row.code}--${index}`} rowSpan={index == 0 ? _row.rowSpan : 1} style={{ borderLeft: '1px solid #F0F0F0' }} >
                                            <span className="text-muted font-weight-bold">
                                                {_text}
                                            </span>
                                        </td>
                                    )
                                })}
                                <td >
                                    <Field
                                        name={`variant-${_row.code}-sku`}
                                        component={InputVertical}
                                        placeholder=""
                                        label={false}
                                        required
                                        customFeedbackLabel={' '}
                                        countChar
                                        maxChar={getMaxLengthSKU(currentChannel?.connector_channel_code)}
                                        absolute={true}
                                        disabled={disableActions}
                                        onBlurChange={async (value) => {
                                            let validateBoolean = {

                                            }
                                            let isError = false;
                                            variants.forEach(_variant => {
                                                if (_variant.code != _row.code) {
                                                    if (values[`variant-${_variant.code}-sku`] == value) {
                                                        isError = true;
                                                        validateBoolean[_variant.code] = true;
                                                    } else {
                                                        validateBoolean[_variant.code] = false;
                                                    }
                                                }
                                            });
                                            validateBoolean[_row.code] = isError;
                                            setFieldValue(`variant-sku_boolean`, validateBoolean)
                                        }}
                                    />
                                </td>
                                <td >
                                    <Field
                                        name={`variant-${_row.code}-price`}
                                        component={InputVertical}
                                        placeholder=""
                                        required
                                        type='number'
                                        customFeedbackLabel={' '}
                                        disabled={disableActions}
                                        absolute={true}
                                    />
                                </td>
                                <td >
                                    <Field
                                        name={`variant-${_row.code}-priceMinimum`}
                                        component={InputVertical}
                                        placeholder=""
                                        required
                                        type='number'
                                        customFeedbackLabel={' '}
                                        disabled={disableActions}
                                        absolute={true}
                                    />
                                </td>
                                <td style={{ borderRight: '1px solid #F0F0F0', }} className="text-center">
                                    {!!currentChannel?.enable_multi_warehouse && (
                                        <div className="d-flex align-items-center justify-content-center">
                                            <span className="mr-2">{formatNumberToCurrency(totalStockOnHand)}</span>
                                            <i
                                                role="button"
                                                className="text-dark far fa-edit"
                                                onClick={() => setCurrentCodesVariant(_row?.code)}
                                            />
                                        </div>
                                    )}
                                    {!currentChannel?.enable_multi_warehouse && (
                                        <>
                                            <Field
                                                name={`variant-${_row.code}-stockOnHand`}
                                                component={InputVertical}
                                                placeholder=""
                                                label={false}
                                                disabled={disableActions || values[`variant-${_row.code}-disable-stock`]}
                                                type='number'
                                                customFeedbackLabel={' '}
                                                absolute={true}
                                            />
                                            {!!values[`variant-${_row.code}-stockReverse`] && <span>Dự trữ: {values[`variant-${_row.code}-stockReverse`]}</span>}
                                        </>
                                    )}
                                </td>
                                <td className="px-0 py-2">
                                    <ImageAndVideo
                                        currentChannel={currentChannel?.connector_channel_code}
                                        variantCode={_row?.code}
                                        variantFiles={variantFiles}
                                        setVariantFiles={(code, files) => {
                                            setVariantFiles(prev => ({
                                                ...prev,
                                                [code]: files
                                            }))
                                        }} />
                                </td>
                                <td style={{ borderRight: '1px solid #F0F0F0', }} >
                                    <Field
                                        name={`variant-${_row.code}-visible`}
                                        component={Switch}
                                        isVariant={true}
                                        disableActions={disableActions}
                                    />
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>

            <ModalVariantStockOnHand
                currentCodesVariant={currentCodesVariant}
                onHide={() => setCurrentCodesVariant(null)}
            />

        </div >
    )
}
export default TablePriceSocial