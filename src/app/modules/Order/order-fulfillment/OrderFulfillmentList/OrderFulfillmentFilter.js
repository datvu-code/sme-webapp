import dayjs from "dayjs";
import React, { Fragment, memo, useEffect, useMemo, useState, useCallback } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from 'react-router-dom';
import queryString from "querystring";
import DateRangePicker from "rsuite/DateRangePicker";
import { omit } from 'lodash';
import { OPTIONS_TYPE_PICKUP, DEFAULT_RANGE_TIME } from "../OrderFulfillmentHelper";
import Card from "../../../../../ui/common/Card";
import { Input, ReSelectStandalone } from "../../../../../ui/common";

const OrderFulfillmentFilter = ({ optionsSmeWarehouse }) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    const [valueRangeTime, setValueRangeTime] = useState([
        new Date(dayjs().subtract(DEFAULT_RANGE_TIME, "day").startOf("day")),
        new Date(dayjs().startOf("day")),
    ]);
    const [search, setSearch] = useState(params?.code || '');

    const disabledFutureDate = useCallback((date) => {
        const unixDate = dayjs(date).unix();
        const today = dayjs().endOf("day").add(1, 'day').unix();
        return unixDate > today;
    }, []);

    useEffect(() => {
        setSearch(params?.code);
    }, [params?.code]);

    useEffect(() => {
        if (!params?.gt || !params?.lt) {
            setValueRangeTime([
                new Date(dayjs().subtract(DEFAULT_RANGE_TIME, "day").startOf("day")),
                new Date(dayjs().startOf("day")),
            ]);
            return;
        }

        const rangeTimeConvert = [params?.gt, params?.lt]?.map((_range) => new Date(_range * 1000));
        setValueRangeTime(rangeTimeConvert);
    }, [params?.gt, params?.lt]);

    const handleRangeTimeChange = useCallback((values) => {
        let queryParams = {};
        if (!!values) {
            const [gtCreateTime, ltCreateTime] = [
                dayjs(values[0]).startOf("day").unix(),
                dayjs(values[1]).endOf("day").unix(),
            ];
            queryParams = { ...params, gt: gtCreateTime, lt: ltCreateTime };

            const rangeTimeConvert = [gtCreateTime, ltCreateTime]?.map((_range) => new Date(_range * 1000));
            setValueRangeTime(rangeTimeConvert);
        } else {
            setValueRangeTime([
                new Date(dayjs().subtract(DEFAULT_RANGE_TIME, "day").startOf("day")),
                new Date(dayjs().startOf("day")),
            ]);
            queryParams = omit({ ...params }, ["gt", "lt"]);
        }
        history.push(`${location.pathname}?${queryString.stringify(queryParams)}`);
    }, [history, location.pathname, params]);

    const optionsTypePickup = useMemo(() => {
        const options = Object.keys(OPTIONS_TYPE_PICKUP).map(key => ({
            value: key,
            label: OPTIONS_TYPE_PICKUP[key]
        }));

        return options;
    }, []);

    const currentTypePickup = useMemo(() => {
        if (!params?.type) return null;

        const typePickup = optionsTypePickup?.find(item => item?.value == params?.type);
        return typePickup;
    }, [params?.type, optionsTypePickup]);

    const currentSmeWarehouse = useMemo(() => {
        if (!params?.sme_warehouse_id) return null;

        const smeWarehouse = optionsSmeWarehouse?.find(item => item?.value == params?.sme_warehouse_id);
        return smeWarehouse;
    }, [params?.sme_warehouse_id, optionsSmeWarehouse]);

    const handleSmeWarehouseChange = useCallback((value) => {
        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, sme_warehouse_id: value?.value })}`);
    }, [history, location.pathname, params]);

    const handleTypePickupChange = useCallback((value) => {
        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, type: value?.value })}`);
    }, [history, location.pathname, params]);

    const handleSearchChange = useCallback((e) => {
        setSearch(e.target.value);
    }, []);

    const handleSearchBlur = useCallback((e) => {
        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, code: e.target.value })}`);
    }, [history, location.pathname, params]);

    const handleSearchKeyDown = useCallback((e) => {
        if (e.keyCode == 13) {
            history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, code: e.target.value })}`);
        }
    }, [history, location.pathname, params]);

    const dateRangeLocale = useMemo(() => ({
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
    }), [formatMessage]);

    return (
        <Fragment>
            <Card className="tw-border-none tw-mb-4 tw-p-0">
                <div className="row mb-4">
                    <div className="col-6">
                        <div className='d-flex align-items-center'>
                            <span className="mr-4" style={{ minWidth: 'fit-content' }}>
                                {formatMessage({ defaultMessage: 'Thời gian' })}
                            </span>
                            <DateRangePicker
                                style={{ float: "right", width: "100%" }}
                                character={" - "}
                                className="custome__style__input__date"
                                format={"dd/MM/yyyy"}
                                value={valueRangeTime}
                                placeholder={"dd/mm/yyyy - dd/mm/yyyy"}
                                placement={"bottomEnd"}
                                disabledDate={disabledFutureDate}
                                onChange={handleRangeTimeChange}
                                locale={dateRangeLocale}
                            />
                        </div>
                    </div>
                    <div className="col-3">
                        <ReSelectStandalone
                            options={optionsSmeWarehouse}
                            className="tw-w-full"
                            // style={{ borderRadius: 0 }}
                            placeholder={formatMessage({ defaultMessage: 'Kho vật lý' })}
                            value={currentSmeWarehouse}
                            isClearable
                            onChange={handleSmeWarehouseChange}
                        />
                    </div>
                    <div className="col-3">
                        <ReSelectStandalone
                            options={optionsTypePickup}
                            className="tw-w-full"
                            // style={{ borderRadius: 0 }}
                            placeholder={formatMessage({ defaultMessage: 'Loại danh sách' })}
                            value={currentTypePickup}
                            isClearable
                            onChange={handleTypePickupChange}
                        />
                    </div>
                </div>
                <div className="row">
                    <div className="col-6">
                        <div className="input-icon pl-0 w-100" style={{ height: "fit-content", width: '100%', position: 'relative' }}>
                            <Input
                                type="text"
                                placeholder={formatMessage({ defaultMessage: 'Mã danh sách' })}
                                leftIcon={<i className="flaticon2-search-1 tw-text-text-secondary tw-text-sm" />}
                                value={search || ''}
                                onChange={handleSearchChange}
                                onBlur={handleSearchBlur}
                                onKeyDown={handleSearchKeyDown}
                                className="tw-w-full"
                            />
                        </div>
                    </div>
                </div>
            </Card>
        </Fragment>
    );
}

export default memo(OrderFulfillmentFilter);