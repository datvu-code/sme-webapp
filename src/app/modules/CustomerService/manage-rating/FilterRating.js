import React, { useMemo, useState } from 'react'
import DateRangePicker from "rsuite/DateRangePicker";
import dayjs from "dayjs";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useIntl } from "react-intl";
import _, { omit } from 'lodash';
import { optionsSearch } from './constants';
import { Input, ReSelectStandalone } from '@/ui/common';
import Card from '@/ui/common/Card';

const FilterRating = ({ channelState }) => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const params = queryString.parse(location.search.slice(1, 100000));

    const [valueRangeTime, setValueRangeTime] = useState((params?.gt && params?.lt) ? [new Date(+params?.gt * 1000), new Date(+params?.lt * 1000)] : null);
    const [userName, setUserName] = useState(params?.search_user || '');
    const [productName, setProductName] = useState(params?.q || '');
    const [refType, setRefType] = useState('ref_order_id');

    const { currentChannel, channelsActive, optionsStores, loadingStores, currentStores } = channelState ?? {}

    const disabledFutureDate = (date) => {
        const unixDate = dayjs(date).unix();
        const today = dayjs().endOf("day").unix();
        return unixDate > today;
    };

    const placeholder = useMemo(() => {
        return `Nhập ${formatMessage(optionsSearch.find(option => option.value == refType).label).toLowerCase()}`
    }, [refType, formatMessage])

    return (
        <Card className='tw-mb-4'>
            {/* Row 1 3 filter */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div className="tw-flex tw-items-center tw-gap-2">
                    <div className="tw-text-sm tw-text-muted tw-flex-shrink-0">
                        {formatMessage({ defaultMessage: 'Thời gian đánh giá' })}
                    </div>
                    <DateRangePicker
                        character={" - "}
                        className="custome__style__input__date_single tw-w-full"
                        format={"dd/MM/yyyy"}
                        value={valueRangeTime}
                        placeholder={"dd/mm/yyyy - dd/mm/yyyy"}
                        placement={"bottomEnd"}
                        disabledDate={disabledFutureDate}
                        onChange={(values) => {
                            let queryParams = {};
                            setValueRangeTime(values);
                            if (!!values) {
                                let [gtCreateTime, ltCreateTime] = [
                                    dayjs(values[0]).startOf("day").unix(),
                                    dayjs(values[1]).endOf("day").unix(),
                                ];

                                queryParams = { ...params, gt: gtCreateTime, lt: ltCreateTime };

                                let rangeTimeConvert = [gtCreateTime, ltCreateTime]?.map(
                                    (_range) => new Date(_range * 1000)
                                );

                                setValueRangeTime(rangeTimeConvert);
                            } else {
                                queryParams = _.omit({ ...params }, ["gt", "lt"]);
                            }

                            history.push(`/customer-service/manage-rating?${queryString.stringify(queryParams)}`);
                        }}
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
                </div>

                <div className='tw-flex tw-items-center tw-gap-2'>
                    <ReSelectStandalone
                        options={channelsActive}
                        placeholder='Chọn sàn'
                        isClearable
                        isMulti
                        value={currentChannel}
                        isLoading={loadingStores}
                        onChange={values => {
                            const channelsPush = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                            history.push(`/customer-service/manage-rating?${queryString.stringify(omit({ ...params, page: 1, channels: channelsPush }, ['stores']))}`.replaceAll('%2C', ','))
                        }}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div>
                                {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                {option.label}
                            </div>
                        }}
                    />

                    <ReSelectStandalone
                        options={optionsStores}
                        placeholder='Chọn gian hàng'
                        isClearable
                        isMulti
                        value={currentStores}
                        isLoading={loadingStores}
                        onChange={values => {
                            const stores = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;

                            history.push(`/customer-service/manage-rating?${queryString.stringify({ ...params, page: 1, stores: stores })}`.replaceAll('%2C', ','))
                        }}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div>
                                {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                {option.label}
                            </div>
                        }}
                    />
                </div>
            </div>

            {/* Row 2 2 filter */}
            <div className="tw-grid tw-grid-cols-1 md:tw-grid-cols-2 tw-gap-2 tw-mt-2">
                <div className="tw-flex tw-flex-col tw-gap-1">
                    <div className='tw-flex tw-items-stretch'>
                        <div className="tw-flex-shrink-0" style={{ width: 220 }}>
                            <ReSelectStandalone
                                isFilter
                                className="tw-w-full"
                                options={optionsSearch}
                                value={optionsSearch.find((_op) => _op.value == refType)}
                                onChange={({ value }) => {
                                    if (!!value) {
                                        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, search_type: value })}`);
                                        setRefType(value);
                                    }
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>{formatMessage(option.label)}</div>;
                                }}
                            />
                        </div>

                        <div className="tw-flex-1 tw-min-w-0">
                            <Input
                                isFilterWithSelect
                                type="text"
                                placeholder={placeholder}
                                leftIcon={<i className="flaticon2-search-1 icon-md"></i>}
                                value={productName}
                                onChange={(e) => {
                                    setProductName(e.target.value)
                                }}
                                onBlur={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, q: productName })}`);
                                }}
                                onKeyDown={(e) => {
                                    if (e.keyCode == 13) {
                                        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, q: productName })}`);
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="tw-flex tw-flex-col tw-gap-1">
                    <Input
                        type="text"
                        placeholder={formatMessage({ defaultMessage: 'Nhập tên người mua' })}
                        leftIcon={<i className="flaticon2-search-1 icon-md"></i>}
                        onBlur={(e) => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, search_user: e.target.value })}`);
                        }}
                        value={userName}
                        onChange={(e) => {
                            setUserName(e.target.value)
                        }}
                        onKeyDown={(e) => {
                            if (e.keyCode == 13) {
                                history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, search_user: e.target.value })}`);
                            }
                        }}
                    />
                </div>
            </div>
        </Card>
    )
}

export default FilterRating