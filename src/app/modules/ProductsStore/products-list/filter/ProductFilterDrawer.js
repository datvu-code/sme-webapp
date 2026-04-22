import { useQuery } from "@apollo/client";
import _ from 'lodash';
import queryString from 'querystring';
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import TreePicker from "rsuite/TreePicker";
import query_scListPrefixName from "../../../../../graphql/query_scListPrefixName";
import { OPTIONS_ORIGIN_IMAGE, OPTIONS_AI_SEO_TITLE, OPTIONS_AI_SEO_DESCRIPTION } from '../../ProductsUIHelpers';
import { Checkbox } from "../../../../../_metronic/_partials/controls";

const ProductFilterDrawer = ({ onToggleDrawer, isOpenDrawer }) => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [filterParams, setFilterParams] = useState({});
    const { data: dataListPrefixName } = useQuery(query_scListPrefixName, {
        fetchPolicy: 'cache-and-network'
    });

    useMemo(
        () => {
            setFilterParams({
                has_origin_img: params?.has_origin_img || undefined,
                prefix_name: params?.prefix_name || undefined,
                prefix_type: params?.prefix_type || undefined,
                seo_title: params?.seo_title || undefined,
                seo_description: params?.seo_description || undefined,
            })
        }, [params?.has_origin_img,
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

    const currentTreePicker = useMemo(() => {
        if (filterParams?.prefix_type == 1) return 1;
        if (!!filterParams?.prefix_name) return filterParams?.prefix_name;

        return null
    }, [filterParams?.prefix_type, filterParams?.prefix_name]);

    const optionsFilterPrefix = useMemo(() => {
        return [
            { value: 1, label: formatMessage({ defaultMessage: 'Sản phẩm chưa có tiền tố tên' }), children: [] },
            {
                value: 2,
                label: formatMessage({ defaultMessage: 'Sản phẩm đã có tiền tố tên' }),
                children: dataListPrefixName?.scListPrefixName?.data?.map(item => ({
                    value: item,
                    label: item,
                    parent_value: 2
                }))
            },
        ]
    }, [dataListPrefixName]);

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
                ..._.omit(params, ['has_origin_img', 'prefix_type', 'prefix_name', 'seo_title', 'seo_description']),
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
                    <div className="drawer-filter-item p-4" style={{ zIndex: '10', position: "relative" }}>
                        <div>
                            <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Ảnh gốc' })}</p>
                            <Select
                                options={OPTIONS_ORIGIN_IMAGE}
                                className="w-100 custom-select-order"
                                styles={{ control: (s) => ({ ...s, borderRadius: "5px", height: "40px" }) }}
                                value={('has_origin_img' in filterParams && Number(filterParams?.has_origin_img)) ?
                                    OPTIONS_ORIGIN_IMAGE.find((_op) => _op.value == filterParams?.has_origin_img)
                                    : Number(filterParams?.has_origin_img)
                                        ? OPTIONS_ORIGIN_IMAGE[0]
                                        : OPTIONS_ORIGIN_IMAGE[0]}
                                onChange={value => {
                                    let valueChecked = value.value;
                                    if (
                                        'has_origin_img' in filterParams
                                        && Number(filterParams?.has_origin_img) == value.value
                                    ) valueChecked = undefined;

                                    onUpdateFilterParams('has_origin_img', valueChecked);
                                    onUpdateFilterParams('page', 1);
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>{formatMessage(option.name)}</div>;
                                }}
                            />

                        </div>
                    </div>

                    <div className="drawer-filter-item p-4">
                        <div>
                            <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: 'Tiền tố tên' })}</p>
                            <TreePicker
                                className="upbase-picker-tree"
                                searchable={false}
                                data={optionsFilterPrefix}
                                style={{ width: '100%', height: 40 }}
                                showIndentLine
                                placement="bottomEnd"
                                defaultExpandAll
                                menuStyle={{ marginTop: 6 }}
                                value={currentTreePicker}
                                placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                                onChange={(value) => {
                                    if (!value) {
                                        onUpdateFilterParams('prefix_type', undefined);
                                        onUpdateFilterParams('prefix_name', undefined);
                                        onUpdateFilterParams('page', 1);
                                    }
                                }}
                                renderTreeIcon={(nodeData, expanded) => {
                                    if (nodeData?.value == 1) return <></>

                                    if (nodeData?.expand) {
                                        return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-caret-down-fill" viewBox="0 0 16 16">
                                            <path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
                                        </svg>
                                    } else {
                                        return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-caret-right-fill" viewBox="0 0 16 16">
                                            <path d="m12.14 8.753-5.482 4.796c-.646.566-1.658.106-1.658-.753V3.204a1 1 0 0 1 1.659-.753l5.48 4.796a1 1 0 0 1 0 1.506z" />
                                        </svg>
                                    }
                                }}
                                onSelect={(value) => {
                                    if (value?.children?.length > 0) {
                                        return;
                                    } else {
                                        let page = 1;
                                        let prefix_name = '';
                                        let prefix_type = 1;

                                        if (value?.children?.length != 0) {
                                            prefix_type = 2,
                                                prefix_name = value?.value
                                        }
                                        onUpdateFilterParams('page', page);
                                        onUpdateFilterParams('prefix_name', prefix_name);
                                        onUpdateFilterParams('prefix_type', prefix_type);
                                    }
                                }}
                                renderTreeNode={nodeData => {
                                    if (nodeData?.value == 1) return <span style={!!nodeData?.children ? { pointerEvents: 'none' } : {}}>{nodeData.label}</span>

                                    return (
                                        <span
                                            className="d-flex align-items-center"
                                            style={!!nodeData?.children ? { cursor: 'not-allowed' } : {}}
                                            onClick={e => {
                                                if (!!nodeData?.children) { e.stopPropagation() }
                                            }}
                                        >
                                            <span style={!!nodeData?.children ? { pointerEvents: 'none' } : {}}>{nodeData.label}</span>
                                        </span>
                                    );
                                }}
                                renderValue={(value, selectedItems, selectedElement) => {
                                    let labels = [selectedElement];
                                    if (!!selectedItems?.parent) {
                                        labels = [selectedItems?.parent?.label].concat(labels)
                                    }

                                    return <div className="d-flex align-items-center">
                                        {!!labels[selectedItems?.value == 1 ? 0 : 1] && <span>{labels[selectedItems?.value == 1 ? 0 : 1]}</span>}
                                    </div>
                                }}
                            />
                        </div>
                    </div>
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