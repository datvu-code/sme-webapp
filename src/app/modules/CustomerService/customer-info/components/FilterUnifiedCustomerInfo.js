import { omit } from 'lodash';
import queryString from 'querystring';
import React, { Fragment, memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import DrawerModal from '../../../../../components/DrawerModal';
import { GenderOptions } from '../customer-info-helper';
import { Input, ReSelectStandalone } from '@/ui/common';
import { Checkbox } from '@/ui/common/Checkbox';
import Button from '@/ui/common/Button';

export const SEARCH_TYPE = {
    UNIFIED: 'unified',
    CUSTOMER: 'channel'
}

const OPTIONS_SEARCH = [
    {
        label: 'Mã trên UpS',
        value: SEARCH_TYPE.UNIFIED,
        placeholder: 'Tìm kiếm theo Họ tên, Số điện thoại, Email, Mã số thuế, Mã khách hàng'
    },
    {
        label: 'Mã trên sàn',
        value: SEARCH_TYPE.CUSTOMER,
        placeholder: 'Tìm kiếm theo Mã tham chiếu khách hàng'
    },
]

const FilterUnifiedCustomerInfo = ({ optionsTags }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const [isOpenDrawer, setOpenDrawer] = useState(false);
    const params = queryString.parse(location.search.slice(1, 100000));
    const [search, setSearch] = useState('');

    useEffect(() => {
        setSearch(params?.q || '');
    }, [params?.q]);

    const has_suggest = useMemo(() => {
        return params?.has_suggest == 1
    }, [params?.has_suggest])

    const searchType = useMemo(() => {
        return params?.search_type || SEARCH_TYPE.UNIFIED
    }, [params?.search_type])

    const filterBlock = useMemo(() => {
        const blockTags = params?.tags?.split(",")?.filter(Boolean)?.map(i => +i);
        const labelTags = optionsTags?.filter(op => blockTags?.includes(op?.value))

        const blockSex = params?.sex;
        const labelSex = GenderOptions?.find(op => blockSex == op?.value)?.label

        const hasChips = (blockTags?.length > 0) || !!blockSex;
        if (!hasChips) return null;

        return (
            <div className="d-flex flex-wrap" style={{ gap: 10 }}>
                {blockTags?.length > 0 && (
                    <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
                        <span>{`${formatMessage({ defaultMessage: "Tags", })}: ${labelTags?.map((t) => t?.label)?.join(", ")}`}</span>
                        <i className="fas fa-times icon-md ml-4"
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "tags"), })}`.replaceAll("%2C", ","));
                            }}
                        />
                    </span>
                )}
                {!!blockSex && (
                    <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
                        <span>{`${formatMessage({ defaultMessage: "Giới tính", })}: `}{labelSex}</span>
                        <i className="fas fa-times icon-md ml-4"
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "sex"), })}`.replaceAll("%2C", ","));
                            }}
                        />
                    </span>
                )}
            </div>
        );
    }, [location?.search, optionsTags]);

    const applySearch = useCallback(() => {
        history.push(
            `${location.pathname}?${queryString.stringify({ ...params, page: 1, q: search || undefined })}`
        );
    }, [history, location.pathname, params, search]);

    const currentSearchTypeOption = useMemo(
        () => OPTIONS_SEARCH.find((_op) => _op.value === searchType) ?? null,
        [searchType]
    );

    return (
        <Fragment>
            <div className="row tw-w-full tw-items-end tw-flex-wrap">
                <div className="col-2 tw-min-w-0 tw-relative tw-pr-0" style={{ zIndex: 76 }}>
                    <ReSelectStandalone
                        options={OPTIONS_SEARCH}
                        value={currentSearchTypeOption}
                        onChange={(option) => {
                            history.push(
                                `${location.pathname}?${queryString.stringify({
                                    ...params,
                                    page: 1,
                                    search_type: option?.value ?? undefined,
                                })}`
                            );
                        }}
                        placeholder={formatMessage({ defaultMessage: 'Loại tìm kiếm' })}
                        isClearable={false}
                        className="tw-w-full"
                        isFilter
                    />
                </div>
                <div className="col-5 tw-min-w-0 tw-pl-0" style={{ minWidth: 200 }}>
                    <Input
                        placeholder={currentSearchTypeOption?.placeholder}
                        value={search ?? ''}
                        onChange={(e) => setSearch(e.target.value ?? '')}
                        onBlur={applySearch}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') applySearch();
                        }}
                        leftIcon={<i className="flaticon2-search-1 icon-md" />}
                        style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
                    />
                </div>
                <div
                    className="col-3 tw-flex tw-items-center tw-shrink-0"
                    style={{
                        border: '1px solid #E4E6EF',
                        borderRadius: 6,
                        padding: '0 12px',
                        height: 32,
                        boxSizing: 'border-box',
                    }}
                >
                    <Checkbox
                        title={formatMessage({ defaultMessage: 'Có khách hàng trùng' })}
                        size="checkbox-md"
                        isSelected={has_suggest}
                        onChange={() => {
                            history.push(
                                `${location.pathname}?${queryString.stringify({
                                    ...params,
                                    page: 1,
                                    has_suggest: has_suggest ? 0 : 1,
                                })}`
                            );
                        }}
                    />
                </div>
                <div className="col-2 tw-flex tw-justify-start tw-mt-3 mt-md-0">
                    <Button
                        leftIcon={
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isOpenDrawer ? '#ff6d49' : '#40464D' }}>
                                <path d="M14 17H5" />
                                <path d="M19 7h-9" />
                                <circle cx="17" cy="17" r="3" />
                                <circle cx="7" cy="7" r="3" />
                            </svg>
                        }
                        variant="secondary"
                        className="btn-elevate"
                        onClick={() => setOpenDrawer((prev) => !prev)}
                    >
                        {formatMessage({ defaultMessage: 'Lọc nâng cao' })}
                    </Button>
                </div>
            </div>
            {filterBlock && (
                <div className="tw-flex tw-flex-wrap tw-mt-4" style={{ gap: 10 }}>
                    {filterBlock}
                </div>
            )}
            <DrawerModal
                open={isOpenDrawer}
                onClose={() => { setOpenDrawer(false) }}
                direction="right"
                size={400}
                enableOverlay={true}
            >
                <OrderReturnFilterDrawer
                    onToggleDrawer={() => { setOpenDrawer(false) }}
                    isOpenDrawer={isOpenDrawer}
                    optionsTags={optionsTags}
                />
            </DrawerModal>
        </Fragment>
    )
};



const OrderReturnFilterDrawer = ({ isOpenDrawer, onToggleDrawer, optionsTags }) => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [filterParams, setFilterParams] = useState({});
    const { formatMessage } = useIntl()

    useEffect(() => {
        if (isOpenDrawer) {
            document.body.classList.add('no-scroll');
        } else {
            document.body.classList.remove('no-scroll');
        }

        return () => {
            document.body.classList.remove('no-scroll');
        };
    }, [isOpenDrawer]);

    useEffect(() => {
        if (isOpenDrawer) {
            setFilterParams({
                tags: params?.tags || undefined,
                sex: params?.sex || undefined,
            })
        }
    }, [params?.tags, params?.sex, isOpenDrawer]);

    const currentTags = useMemo(() => {
        const parseReason = filterParams?.tags?.split(',');
        const _current = optionsTags?.filter(_option => parseReason?.some(param => param == _option?.value));
        return _current || []
    }, [filterParams, optionsTags]);

    const currentSex = useMemo(() => {
        const _current = GenderOptions?.find(_option => filterParams?.sex == _option?.value);
        return _current?.value
    }, [filterParams]);

    const onResetFilterParams = useCallback(() => { setFilterParams({}) }, []);

    const onUpdateFilterParams = useCallback((key, value) => {
        setFilterParams(prevParams => ({ ...prevParams, [key]: value }))
    }, []);

    const onRemoveFilterProducts = useCallback(() => onResetFilterParams(), []);

    const onConfirmFilterProducts = useCallback(() => {
        let filtered = {
            ...omit(params, ['tags', 'sex']),
            ...filterParams,
            page: 1
        };

        for (const key in filtered) {
            if (filtered[key] === undefined) delete filtered[key]
        };

        history.push(`${location.pathname}?${queryString.stringify({ ...filtered })}`.replaceAll('%2C', '\,'));
        onResetFilterParams();
        onToggleDrawer();
    }, [filterParams]);

    return (
        <div className="drawer-filter-wrapper d-flex flex-column justify-content-between">
            <div className="d-flex flex-column">
                <div className="drawer-filter-header d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-between px-4 flex-grow-1">
                        <p className="drawer-filter-title font-weight-bold mb-0">{formatMessage({ defaultMessage: 'Lọc khách hàng' })}</p>
                        <span onClick={onToggleDrawer}><i className="drawer-filter-icon fas fa-times icon-md ml-6"></i></span>
                    </div>
                </div>

                <div style={{ overflow: 'scroll', overflowX: 'hidden', height: '84vh' }}>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Giới tính" })}</p>
                        <Select
                            options={GenderOptions}
                            className="w-100 custom-select-order"
                            style={{ borderRadius: 0 }}
                            placeholder={formatMessage({ defaultMessage: "Giới tính" })}
                            value={GenderOptions.find((_op) => _op.value == currentSex)}
                            onChange={(value) => {
                                onUpdateFilterParams('sex', value.value)
                            }} />
                    </div>
                    <div className="drawer-filter-item p-4">
                        <p className="mb-2 font-weight-bold">{formatMessage({ defaultMessage: "Tag" })}</p>
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Tag" })}
                            isMulti
                            isClearable
                            value={currentTags || []}
                            onChange={values => {
                                let paramsTags = values?.length > 0
                                    ? values?.map(value => value?.value)?.join(',')
                                    : undefined;
                                onUpdateFilterParams('tags', paramsTags);
                            }}
                            options={optionsTags}
                        />
                    </div>
                </div>
            </div>
            <div className="form-group my-4 mx-4 d-flex justify-content-between">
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

export default memo(FilterUnifiedCustomerInfo);