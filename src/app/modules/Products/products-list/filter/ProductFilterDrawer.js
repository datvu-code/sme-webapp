import React, { memo, useCallback, useMemo, useState } from "react";
import { useProductsUIContext } from "../../ProductsUIContext";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import { ReSelectStandalone } from "../../../../../ui/common";
import { Button } from "../../../../../ui/common";
import { RadioGroup } from "../../../../../ui/common";
import { Formik, Field } from "formik";
import { OPTIONS_CONNECTED, OPTIONS_ORIGIN_IMAGE, PRODUCT_TYPE } from '../../ProductsUIHelpers';
import { useQuery } from "@apollo/client";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import query_sme_brands from "../../../../../graphql/query_sme_brands";
import _ from 'lodash';
import { useIntl } from "react-intl";

const ProductFilterDrawer = ({ isOpenDrawer, onToggleDrawer }) => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));

    const { optionsProductTag } = useProductsUIContext();
    const [filterParams, setFilterParams] = useState({});

    const { data: dataStore, loading } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });
    const { formatMessage } = useIntl()
    useMemo(
        () => {
            setFilterParams({
                store: params?.store || undefined,
                brands: params?.brands || undefined,
                tags: params?.tags || undefined,
                has_origin_image: params?.has_origin_image || undefined,
                has_sc_product_linking: params?.has_sc_product_linking || undefined,
                is_combo: params?.is_combo || undefined,
            })
        }, [params?.tags, params?.has_origin_image, params?.has_sc_product_linking, isOpenDrawer, params?.store, params?.brands]
    );

    const currentTags = useMemo(
        () => {
            let parseParamsTags = filterParams?.tags?.split(',');
            let _current = optionsProductTag?.filter(
                _option => parseParamsTags?.some(param => Number(param) == _option?.value)
            );

            return _current || []
        }, [filterParams, optionsProductTag]
    );

    const [current, options] = useMemo(() => {
        let _options = dataStore?.sc_stores?.map(_store => {
            let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
            return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
        }) || [];

        let _current = _options.find(_store => _store.value == filterParams?.store) || null
        return [_current, _options]
    }, [dataStore, filterParams]);
    const optionBrands = useMemo(() => {
        if (!dataBrand?.sme_brands?.length) return []
        let _options = dataBrand?.sme_brands?.map(brand => {
            return { label: brand.name, value: brand.id }
        })
        return _options
    }, [dataBrand])

    const currentBrands = useMemo(
        () => {
            let parseParamsBrands = filterParams?.brands?.split(',');
            let _current = optionBrands?.filter(
                _option => parseParamsBrands?.some(param => Number(param) == _option?.value)
            );

            return _current || []
        }, [filterParams, optionBrands]
    );

    const onResetFilterParams = useCallback(
        () => {
            setFilterParams({})
        }, []
    );

    const onUpdateFilterParams = useCallback(
        (key, value) => {
            console.log(value)
            setFilterParams(prevParams => ({
                ...prevParams,
                [key]: value
            }))
        }, []
    );

    const onRemoveFilterProducts = useCallback(
        () => {
            onResetFilterParams();
        }, []
    );

    const onConfirmFilterProducts = useCallback(
        () => {
            let filtered = {
                ..._.omit(params, ['store', 'tags', 'has_origin_image', 'has_sc_product_linking', 'is_combo', 'page', 'brands']),
                ...filterParams
            };

            for (const key in filtered) {
                if (filtered[key] === undefined) delete filtered[key]
            };

            history.push(`${location.pathname}?${queryString.stringify({
                ...filtered
            })}`.replaceAll('%2C', '\,'));
            onResetFilterParams();
            onToggleDrawer();
        }, [filterParams]
    );

    return (
        <div className="drawer-filter-wrapper d-flex flex-column justify-content-between">
            <div className="d-flex flex-column">
                <div className="drawer-filter-header d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-between px-4 flex-grow-1">
                        <p className="drawer-filter-title font-weight-bold mb-0">{formatMessage({ defaultMessage: 'Lọc sản phẩm' })}</p>
                        <span onClick={onToggleDrawer}><i className="drawer-filter-icon fas fa-times icon-md ml-6"></i></span>
                    </div>
                </div>

                <div className="drawer-filter-item p-4">
                    <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Tag sản phẩm' })}</p>
                    <ReSelectStandalone
                        placeholder={formatMessage({ defaultMessage: "Nhập tag sản phẩm" })}
                        isMulti
                        isClearable
                        value={currentTags}
                        onChange={values => {
                            let paramsTag = values?.length > 0
                                ? _.map(values, 'value')?.join(',')
                                : undefined;

                            onUpdateFilterParams('tags', paramsTag);
                        }}
                        options={optionsProductTag}
                        hideBottom
                    />
                </div>

                <div className="drawer-filter-item p-4">
                    <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Nhãn quản lý' })}</p>
                    <ReSelectStandalone
                        placeholder={formatMessage({ defaultMessage: "Chọn nhãn quản lý" })}
                        isMulti
                        isClearable
                        value={currentBrands}
                        onChange={values => {
                            let paramsBrands = values?.length > 0
                                ? _.map(values, 'value')?.join(',')
                                : undefined;

                            onUpdateFilterParams('brands', paramsBrands);
                        }}
                        options={optionBrands}
                        hideBottom
                    />
                </div>

                <div className="drawer-filter-item p-4">
                    <p className="mb-4 font-weight-bold">{formatMessage({ defaultMessage: 'Ảnh gốc sản phẩm' })}</p>
                    <Formik
                        initialValues={{
                            has_origin_image: filterParams?.has_origin_image !== undefined ? Number(filterParams?.has_origin_image) : undefined
                        }}
                        enableReinitialize
                    >
                        <Field
                            name="has_origin_image"
                            component={RadioGroup}
                            options={OPTIONS_ORIGIN_IMAGE?.map(_option => ({
                                value: _option.value,
                                label: formatMessage(_option.name)
                            }))}
                            direction="column"
                            className="mb-0"
                            onChangeOption={(value) => {
                                let valueChecked = value;
                                if (
                                    'has_origin_image' in filterParams
                                    && Number(filterParams?.has_origin_image) == value
                                ) valueChecked = undefined;

                                onUpdateFilterParams('has_origin_image', valueChecked)
                            }}
                        />
                    </Formik>
                </div>

                <div className="drawer-filter-item p-4">
                    <p className="mb-4 font-weight-bold">{formatMessage({ defaultMessage: 'Liên kết sản phẩm sàn' })}</p>
                    <Formik
                        initialValues={{
                            has_sc_product_linking: filterParams?.has_sc_product_linking !== undefined ? Number(filterParams?.has_sc_product_linking) : undefined
                        }}
                        enableReinitialize
                    >
                        <Field
                            name="has_sc_product_linking"
                            component={RadioGroup}
                            options={OPTIONS_CONNECTED?.map(_option => ({
                                value: _option.value,
                                label: formatMessage(_option.name)
                            }))}
                            direction="column"
                            className="mb-0"
                            onChangeOption={(value) => {
                                let valueChecked = Number(value);
                                if (
                                    'has_sc_product_linking' in filterParams
                                    && Number(filterParams?.has_sc_product_linking) == value
                                ) valueChecked = undefined;

                                onUpdateFilterParams('has_sc_product_linking', valueChecked)
                                !valueChecked && onUpdateFilterParams('store', undefined)
                            }}
                        />
                    </Formik>
                    <div
                        className="mt-4"
                        style={{
                            transition: 'all 0.3s ease',
                            display: filterParams?.has_sc_product_linking != undefined ? 'block' : 'none'
                        }}
                    >
                        <ReSelectStandalone
                            value={current}
                            options={options}
                            placeholder={formatMessage({ defaultMessage: 'Gian hàng' })}
                            isClearable
                            isLoading={loading}
                            onChange={value => {
                                onUpdateFilterParams('store', value?.value || undefined);
                                onUpdateFilterParams('page', 1);
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div> <img src={option.logo} style={{ width: 20, height: 20, marginRight: 8 }} /> {option.label}</div>
                            }}
                            hideBottom
                        />
                    </div>
                </div>

                <div className="drawer-filter-item p-4">
                    <p className="mb-4 font-weight-bold">{formatMessage({ defaultMessage: 'Loại sản phẩm' })}</p>
                    <Formik
                        initialValues={{
                            is_combo: filterParams?.is_combo !== undefined ? Number(filterParams?.is_combo) : undefined
                        }}
                        enableReinitialize
                    >
                        <Field
                            name="is_combo"
                            component={RadioGroup}
                            options={PRODUCT_TYPE?.map(_option => ({
                                value: _option.value,
                                label: formatMessage(_option.name)
                            }))}
                            direction="column"
                            className="mb-0"
                            onChangeOption={(value) => {
                                let valueChecked = Number(value);
                                if (
                                    'is_combo' in filterParams
                                    && Number(filterParams?.is_combo) == value
                                ) valueChecked = undefined;

                                onUpdateFilterParams('is_combo', valueChecked)
                            }}
                        />
                    </Formik>
                </div>
            </div>

            <div className="form-group my-6 mx-4 d-flex justify-content-between tw-flex tw-flex-row tw-gap-4">
                <Button
                    variant="secondary"
                    size="large"
                    className="tw-w-1/2"
                    onClick={onRemoveFilterProducts}
                >
                    {formatMessage({ defaultMessage: 'Xoá bộ lọc' })}
                </Button>
                <Button
                    variant="primary"
                    size="large"
                    className="tw-w-1/2"
                    onClick={onConfirmFilterProducts}
                >
                    {formatMessage({ defaultMessage: 'Lọc' })}
                </Button>
            </div>
        </div>
    )
};

export default memo(ProductFilterDrawer);