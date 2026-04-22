import React, { Fragment, memo, useMemo, useState, useEffect } from 'react';
import { useHistory, useLocation } from "react-router-dom";
import { useQuery } from "@apollo/client";
import queryString from 'querystring';
import _ from 'lodash';
import DateRangePicker from 'rsuite/DateRangePicker';
import query_sme_inventory_checklist_tags from "../../../../graphql/query_sme_inventory_checklist_tags";
import { useIntl } from "react-intl";
import dayjs from 'dayjs';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import query_sme_brands from '../../../../graphql/query_sme_brands';
import { ReSelectStandalone } from '../../../../ui/common';
import { Input } from '../../../../ui/common';

const InventoryChecklistFilter = ({ whereCondition }) => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [valueRangeTime, setValueRangeTime] = useState(null);
    const [searchCode, setSearchCode] = useState(params?.code || '');
    const { formatMessage } = useIntl();

    useEffect(() => {
        setSearchCode(params?.code || '');
    }, [params?.code]);
    const currentTags =
        () => {
            let parseParamsTags = params?.tags?.split(',');
            let _current = dataSmeInventoriesTags?.sme_inventory_checklist_tags?.filter(
                _option => parseParamsTags?.some(param => Number(param) == _option?.id)
            );

            return _current?.map(item => ({ label: item.title, value: item.id, }))
        }
    const { data: dataSmeInventoriesTags } = useQuery(query_sme_inventory_checklist_tags, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });

    const optionBrands = useMemo(() => {
        if (!dataBrand?.sme_brands?.length) return []
        let _options = dataBrand?.sme_brands?.map(brand => {
            return { label: brand.name, value: brand.id }
        })
        return _options
    }, [dataBrand])

    const currentBrands = useMemo(
        () => {
            let parseParamsBrands = params?.brands?.split(',');
            let _current = optionBrands?.filter(
                _option => parseParamsBrands?.some(param => Number(param) == _option?.value)
            );

            return _current || []
        }, [params?.brands, optionBrands]
    );
    useMemo(
        () => {
            if (!params?.gt || !params?.lt) return;

            let rangeTimeConvert = [params?.gt, params?.lt]?.map(
                _range => new Date(_range * 1000)
            );
            setValueRangeTime(rangeTimeConvert);
        }, [params?.gt, params?.lt]
    );

    const disabledFutureDate = (date) => {
        const today = new Date();
        return date > today; // trả về true nếu ngày được chọn là ngày trong tương lai
    };


    return (
        <Fragment>
            <div className="form-group row" style={{ marginBottom: 0 }}>
                <div className="col-6">
                    <div className="row mb-4">
                        <div className="col-3 d-flex align-items-center">
                            <span style={{ textAlign: 'left' }}>{formatMessage({ defaultMessage: "Mã kiểm kho" })}:</span>
                        </div>
                        <div className="col-9">
                            <Input
                                type="text"
                                placeholder={formatMessage({ defaultMessage: "Mã kiểm kho" })}
                                value={searchCode}
                                onChange={(e) => setSearchCode(e.target.value)}
                                leftIcon={
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="11" cy="11" r="8"></circle>
                                        <path d="m21 21-4.35-4.35"></path>
                                    </svg>
                                }
                                onBlur={() => {
                                    history.push(`/products/inventory/list?${queryString.stringify({
                                        ...params,
                                        page: 1,
                                        code: searchCode || undefined
                                    })}`)
                                }}
                                onKeyDown={(e) => {
                                    if (e.keyCode === 13) {
                                        history.push(`/products/inventory/list?${queryString.stringify({
                                            ...params,
                                            page: 1,
                                            code: searchCode || undefined
                                        })}`)
                                    }
                                }}
                            />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-3 d-flex align-items-center">
                            <span style={{ textAlign: 'left' }}>{formatMessage({ defaultMessage: "Nhập tags" })}:</span>
                        </div>
                        <div className="col-9" style={{ zIndex: 22 }}>
                            <ReSelectStandalone
                                placeholder={formatMessage({ defaultMessage: "Nhập tags" })}
                                isMulti
                                isClearable
                                value={currentTags()}
                                options={dataSmeInventoriesTags?.sme_inventory_checklist_tags?.map(__ => {
                                    return {
                                        label: __.title,
                                        value: __.id
                                    }
                                })}
                                onChange={values => {
                                    let paramsTag = values?.length > 0
                                        ? _.map(values, 'value')?.join(',')
                                        : undefined;

                                    history.push(`/products/inventory/list?${queryString.stringify({
                                        ...params,
                                        page: 1,
                                        tags: paramsTag
                                    })}`)

                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="col-6">
                    <div className="row mb-4">
                        <div className="col-3 d-flex align-items-center">
                            <span style={{ textAlign: 'left' }}>{formatMessage({ defaultMessage: 'Chọn nhãn quản lý' })}:</span>
                        </div>
                        <div className="col-9" style={{ zIndex: 22 }}>
                            <ReSelectStandalone
                                isMulti
                                isClearable
                                placeholder={formatMessage({ defaultMessage: 'Chọn nhãn quản lý' })}
                                value={currentBrands}
                                options={optionBrands}
                                onChange={values => {
                                    if (!values?.length) {
                                        history.push(`/products/inventory/list?${queryString.stringify(
                                            _.omit({
                                                ...params,
                                            }, ['brands'])
                                        )}`)
                                        return
                                    }
                                    const brandParams = values?.map(item => item?.value)?.join(',')
                                    history.push(`/products/inventory/list?${queryString.stringify({
                                        ...params,
                                        page: 1,
                                        brands: brandParams
                                    })}`.replaceAll('%2C', '\,'))
                                }}
                            />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-3 d-flex align-items-center">
                            <span style={{ textAlign: 'left' }}>{formatMessage({ defaultMessage: 'Thời gian tạo' })}:</span>
                        </div>
                        <div className="col-9">
                            <DateRangePicker
                                style={{ width: '100%' }}
                                character={' - '}
                                format={'dd/MM/yyyy'}
                                value={valueRangeTime}
                                disabledDate={disabledFutureDate}
                                placeholder={'dd/mm/yyyy - dd/mm/yyyy'}
                                placement={'bottomEnd'}
                                onChange={values => {
                                    let queryParams = {};
                                    setValueRangeTime(values)

                                    if (!!values) {
                                        let [gtCreateTime, ltCreateTime] = [dayjs(values[0]).startOf('day').unix(), dayjs(values[1]).endOf('day').unix()];

                                        queryParams = {
                                            ...params,
                                            gt: gtCreateTime,
                                            lt: ltCreateTime
                                        }
                                    } else {
                                        queryParams = _.omit({ ...params }, ['gt', 'lt'])
                                    }

                                    history.push(`/products/inventory/list?${queryString.stringify(queryParams)}`);
                                }}
                                locale={{
                                    sunday: 'CN',
                                    monday: 'T2',
                                    tuesday: 'T3',
                                    wednesday: 'T4',
                                    thursday: 'T5',
                                    friday: 'T6',
                                    saturday: 'T7',
                                    ok: formatMessage({ defaultMessage: 'Đồng ý' }),
                                    today: formatMessage({ defaultMessage: 'Hôm nay' }),
                                    yesterday: formatMessage({ defaultMessage: 'Hôm qua' }),
                                    hours: formatMessage({ defaultMessage: 'Giờ' }),
                                    minutes: formatMessage({ defaultMessage: 'Phút' }),
                                    seconds: formatMessage({ defaultMessage: 'Giây' }),
                                    formattedMonthPattern: 'MM/yyyy',
                                    formattedDayPattern: 'dd/MM/yyyy',
                                    // for DateRangePicker
                                    last7Days: formatMessage({ defaultMessage: '7 ngày qua' })
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Fragment>
    )
}

export default memo(InventoryChecklistFilter);