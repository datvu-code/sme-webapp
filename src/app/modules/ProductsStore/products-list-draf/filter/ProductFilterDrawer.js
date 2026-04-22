import _ from 'lodash';
import queryString from 'querystring';
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import { OPTIONS_AI_SEO_DESCRIPTION, OPTIONS_AI_SEO_TITLE } from '../../ProductsUIHelpers';

const ProductFilterDrawer = ({ onToggleDrawer, isOpenDrawer }) => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [filterParams, setFilterParams] = useState({});
    // const { data: dataListPrefixName } = useQuery(query_scListPrefixName, {
    //     fetchPolicy: 'cache-and-network'
    // });

    useMemo(
        () => {
            setFilterParams({
                prefix_name: params?.prefix_name || undefined,
                prefix_type: params?.prefix_type || undefined,
                seo_title: params?.seo_title || undefined,
                seo_description: params?.seo_description || undefined,
            })
        }, [
        params?.prefix_type,
        params?.prefix_name,
        params?.seo_title,
        params?.seo_description,
        isOpenDrawer
    ]
    );

    useEffect(() => {
        const style = document.createElement('style');
        style.type = 'text/css';
        style.innerHTML = '.rs-picker-popup { z-index: 101 !important; }';
        if (isOpenDrawer)
            document.head.appendChild(style);
        else style.remove();
        return () => {
            style.remove()
        }
    }, [isOpenDrawer])

    // const currentTreePicker = useMemo(() => {
    //     if (filterParams?.prefix_type == 1) return 1;
    //     if (!!filterParams?.prefix_name) return filterParams?.prefix_name;

    //     return null
    // }, [filterParams?.prefix_type, filterParams?.prefix_name]);

    // const optionsFilterPrefix = useMemo(() => {
    //     return [
    //         { value: 1, label: formatMessage({ defaultMessage: 'Sản phẩm chưa có tiền tố tên' }), children: [] },
    //         {
    //             value: 2,
    //             label: formatMessage({ defaultMessage: 'Sản phẩm đã có tiền tố tên' }),
    //             children: dataListPrefixName?.scListPrefixName?.data?.map(item => ({
    //                 value: item,
    //                 label: item,
    //                 parent_value: 2
    //             }))
    //         },
    //     ]
    // }, [dataListPrefixName]);

    const onResetFilterParams = useCallback(
        () => {
            setFilterParams({})
        }, []
    );

    const onUpdateFilterParams = useCallback(
        (key, value) => {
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
                ..._.omit(params, ['prefix_type', 'prefix_name', 'seo_title', 'seo_description']),
                ...filterParams,
            };

            for (const key in filtered) {
                if (filtered[key] === undefined) delete filtered[key]
            };

            history.push(
                `${location.pathname}?${queryString.stringify(filtered)}`
                    .replaceAll('%2C', '\,')
            );
            onResetFilterParams();
            onToggleDrawer();
        }, [filterParams, location?.search]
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

                <div className="drawer-filter-body">
                    <div className="drawer-filter-item p-4">
                        <p className="mb-4 font-weight-bold">{formatMessage({ defaultMessage: "Tên sản phẩm" })}</p>
                        <div
                            className="row"
                        >
                            {OPTIONS_AI_SEO_TITLE?.map(_option => {
                                let parseSeoTitles = filterParams?.seo_title?.split(',') || [];
                                return (
                                    <div className="mb-2 col-4 pr-0" key={_option?.value}>
                                        <Checkbox
                                            inputProps={{
                                                'aria-label': 'checkbox'
                                            }}
                                            title={_option.label}
                                            isSelected={parseSeoTitles?.find(element => element == _option.value) ? true : false}
                                            onChange={(e) => {
                                                if (parseSeoTitles?.find(element => element == _option.value)) {
                                                    onUpdateFilterParams('seo_title', parseSeoTitles.filter(_value => _value != _option.value).join())
                                                    onUpdateFilterParams('page', 1);
                                                } else {
                                                    onUpdateFilterParams('seo_title', parseSeoTitles.concat([_option.value]).join())
                                                    onUpdateFilterParams('page', 1);
                                                }
                                            }}
                                        />
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-4 font-weight-bold">{formatMessage({ defaultMessage: "Mô tả sản phẩm" })}</p>
                        <div
                            className="row"
                        >
                            {OPTIONS_AI_SEO_DESCRIPTION?.map(_option => {
                                let parseSeoDescriptions = filterParams?.seo_description?.split(',') || [];
                                return (
                                    <div className="mb-2 col-4 pr-0" key={_option?.value}>
                                        <Checkbox
                                            inputProps={{
                                                'aria-label': 'checkbox'
                                            }}
                                            title={_option.label}
                                            isSelected={parseSeoDescriptions?.find(element => element == _option.value) ? true : false}
                                            onChange={(e) => {
                                                if (parseSeoDescriptions?.find(element => element == _option.value)) {
                                                    onUpdateFilterParams('seo_description', parseSeoDescriptions.filter(_value => _value != _option.value).join())
                                                    onUpdateFilterParams('page', 1);
                                                } else {
                                                    onUpdateFilterParams('seo_description', parseSeoDescriptions.concat([_option.value]).join())
                                                    onUpdateFilterParams('page', 1);
                                                }
                                            }}
                                        />
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>
            <div className="form-group my-6 mx-4 d-flex justify-content-between">
                <button
                    className="btn btn-light btn-elevate mr-6"
                    style={{ width: '47%' }}
                    onClick={onRemoveFilterProducts}
                >
                    <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'Xoá bộ lọc' })}</span>
                </button>
                <button
                    className={`btn btn-primary font-weight-bold`}
                    style={{ width: '47%' }}
                    onClick={onConfirmFilterProducts}
                >
                    <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'Lọc' })}</span>
                </button>
            </div>
        </div>
    )
};

export default memo(ProductFilterDrawer);