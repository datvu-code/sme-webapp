import dayjs from "dayjs";
import _ from "lodash";
import queryString from "querystring";
import React, { Fragment, memo, useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import isAfter from 'date-fns/isAfter';

import DateRangePicker from "rsuite/DateRangePicker";
import {
    ACTOR_HISTORY_TRANSACTION,
    SEARCH_OPTIONS_HISTORY,
    TYPE_HISTORY_TRANSACTION,
    SEARCH_OPTIONS_HISTORY_BY_GOODS,
} from "../WarehouseBillsUIHelper";
import { useIntl } from "react-intl";
import { isBefore } from "date-fns";
import ModalExportWarehouseHistory from "./ModalExportWarehouseHistory";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import ModalExportActions from "./ModalExportActions";
import Tab from "../../../../ui/common/Tab";
import Button from "../../../../ui/common/Button";
import Card from "../../../../ui/common/Card";
import { ReSelectStandalone, Input } from "../../../../ui/common";
import { HistoryRounded } from "@material-ui/icons";

const SearchIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
    </svg>
);

const WarehouseBillHistoryFilter = ({ defaultWarehouse, tabPage, dataWarehouse, dataBrands }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [openModal, setOpenModal] = useState(false);
    const [openModalExportActions, setOpenModalExportActions] = useState(false);
    const [search, setSearch] = useState("");
    const [valueRangeTime, setValueRangeTime] = useState([
        new Date(dayjs().subtract(7, "day").startOf("day")),
        new Date(dayjs().subtract(1, "day").endOf("day")),
    ]);
    const [rangeTimeTabActions, setRangeTimeTabActions] = useState([
        new Date(dayjs().subtract(6, "day").startOf("day")),
        new Date(dayjs().endOf("day")),
    ]);

    const warehouses = useMemo(() => {
        if (tabPage == 'goods' && params?.warehouse_type == 2) {
            return [{ id: 'all', name: 'Tất cả' }, dataWarehouse?.smeWarehouse?.data?.filter(wh => wh?.fulfillment_by == 2)].flat()
        }
        if (tabPage == 'goods' && params?.warehouse_type == 4) {
            return [{ id: 'all', name: 'Tất cả' }, dataWarehouse?.smeWarehouse?.data?.filter(wh => wh?.fulfillment_by == 4)].flat()
        }
        return tabPage == 'goods' ? [{ id: 'all', name: 'Tất cả' }, dataWarehouse?.smeWarehouse?.data?.filter(wh => wh?.fulfillment_by == 1 || wh?.fulfillment_by == 3)].flat() : dataWarehouse?.smeWarehouse?.data
    }, [dataWarehouse, tabPage, params?.warehouse_type])

    const optionBrands = useMemo(() => {
        return dataBrands?.sme_brands?.map(item => ({
            label: item?.name,
            value: item?.id
        })) || [];
    }, [dataBrands]);
    useMemo(() => {
        if (!params?.gt || !params?.lt) return;
        let rangeTimeConvert = [params?.gt, params?.lt]?.map((_range) => new Date(_range * 1000));
        setValueRangeTime(rangeTimeConvert);
    }, [params?.gt, params?.lt]);

    useMemo(() => {
        setSearch(params?.q ?? "");
    }, [params?.q]);

    const TABS = [
        {
            title: formatMessage({ defaultMessage: "Theo hàng hóa" }),
            key: "goods",
        },
        {
            title: formatMessage({ defaultMessage: "Theo hoạt động" }),
            key: "actions",
        },
    ];

    const TABS_WAREHOUSE = [
        { id: 1, title: formatMessage({ defaultMessage: 'Kho nhà bán' }) },
        { id: 2, title: formatMessage({ defaultMessage: 'Kho dịch vụ' }) },
        { id: 4, title: formatMessage({ defaultMessage: 'Kho Smart' }) },
    ];

    const tabActive = useMemo(() => {
        if (!params?.warehouse_type) return TABS_WAREHOUSE[0].id

        return params?.warehouse_type
    }, [params?.warehouse_type]);

    const disabledFutureDate = (date, warehouse_type) => {
        const unixDate = dayjs(date).unix();
        const today = dayjs().startOf('day').add(warehouse_type != "2" ? 1 : 0, 'day').unix();

        return unixDate >= today;
    }

    const [is_report_inventory, report_inventory_complete_at] = useMemo(() => {
        const allWh = dataWarehouse?.smeWarehouse?.data?.filter(wh => wh?.fulfillment_by == 1 || wh?.fulfillment_by == 3)
        const list = (params?.warehouseId && params?.warehouseId != 'all')
            ? allWh?.filter(w => params.warehouseId?.split(',')?.map(id => +id).includes(w?.id))
            : allWh;
        if (!list?.length) {
            return [false, null];
        }
        const isAllReported = list.some(w => w?.is_report_inventory === 1);
        const latestTime = list
            .map(w => w?.report_inventory_complete_at)
            .filter(Boolean)
            .map(time => {
                return dayjs(time);
            })
            .sort((a, b) => b.valueOf() - a.valueOf())[0];

        return [isAllReported, latestTime ? latestTime.format("DD-MM-YYYY HH:mm:ss") : null];
    }, [dataWarehouse, params?.warehouseId])
    const handleTabMainClick = (tab) => {
        setValueRangeTime([
            new Date(dayjs().subtract(7, "day").startOf("day")),
            new Date(dayjs().subtract(1, "day").endOf("day")),
        ]);
        setRangeTimeTabActions([
            new Date(dayjs().subtract(6, "day").startOf("day")),
            new Date(dayjs().endOf("day")),
        ]);
        if (tab?.key == 'actions') {
            const [gtCreateTime, ltCreateTime] = [
                dayjs().subtract(6, "day").startOf("day").unix(),
                dayjs().endOf("day").unix(),
            ];
            history.push(`/products/warehouse-bill/history?tab=${tab.key}&${queryString.stringify({ page: 1, gt: gtCreateTime, lt: ltCreateTime })}`);
        } else {
            history.push(`/products/warehouse-bill/history?tab=${tab.key}`);
        }
    };

    const tabsMain = TABS.map(tab => ({
        label: tab.title,
        value: tab.key,
        key: tab.key,
        isActive: () => tabPage === tab.key,
        onClick: () => handleTabMainClick(tab),
    }));

    const tabsWarehouse = TABS_WAREHOUSE.map(tab => ({
        label: tab.title,
        value: tab.id,
        key: tab.id,
        isActive: () => tab.id == tabActive,
        onClick: () => {
            setValueRangeTime([
                new Date(dayjs().subtract(7, "day").startOf("day")),
                new Date(dayjs().subtract(1, "day").endOf("day")),
            ]);
            history.push(`/products/warehouse-bill/history?warehouse_type=${tab.id}`);
        },
    }));

    return (
        <Fragment>
            {openModal && <ModalExportWarehouseHistory openModal={setOpenModal} />}
            {openModalExportActions && <ModalExportActions openModal={setOpenModalExportActions} />}
            <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
                <Tab tabs={tabsMain} />
            </div>
            <Card isCardInline>
                {params?.tab != 'actions' && (
                    <div className="mb-4">
                        <Tab tabs={tabsWarehouse} />
                    </div>
                )}
                <div className="row mb-4 align-items-center">
                    <div className="col-1">
                        <span className="p-0 m-0">{formatMessage({ defaultMessage: "Thời gian" })}:</span>
                    </div>
                    <div className="col-3 m-0 p-0">
                        <DateRangePicker
                            style={{ width: "100%" }}
                            character={" - "}
                            format={"dd/MM/yyyy"}
                            value={tabPage == "goods" ? valueRangeTime : rangeTimeTabActions}
                            disabledDate={(date) => disabledFutureDate(date, params?.warehouse_type)}
                            placeholder={"dd/mm/yyyy - dd/mm/yyyy"}
                            placement={"bottomStart"}
                            cleanable={tabPage !== "goods"}
                            onChange={(values) => {
                                let queryParams = {};
                                if (tabPage == "goods") {
                                    setValueRangeTime(values);
                                } else {
                                    setRangeTimeTabActions(values);
                                }
                                if (!!values) {
                                    let [gtCreateTime, ltCreateTime] = [
                                        dayjs(values[0])
                                            .startOf("day")
                                            .unix(),
                                        dayjs(values[1])
                                            .endOf("day")
                                            .unix(),
                                    ];

                                    queryParams = {
                                        ...params,
                                        page: 1,
                                        gt: gtCreateTime,
                                        lt: ltCreateTime,
                                    };
                                } else {
                                    queryParams = _.omit({ ...params, page: 1 }, ["gt", "lt"]);
                                }

                                history.push(
                                    `/products/warehouse-bill/history?${queryString.stringify(
                                        queryParams
                                    )}`
                                );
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
                                // for DateRangePicker
                                last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                            }}
                        />
                    </div>
                    <div className="col-3" style={{ zIndex: 91 }}>
                        <ReSelectStandalone
                            placeholder={formatMessage({ defaultMessage: "Nhãn hàng" })}
                            isClearable
                            isMulti
                            className="w-100"
                            value={optionBrands?.filter(item => (params?.brands?.split(',') || [])?.filter(Boolean).includes(String(item?.value))) || []}
                            options={optionBrands || []}
                            onChange={(values) => {
                                if (!values || values?.length === 0) {
                                    history.push(`/products/warehouse-bill/history?${queryString.stringify(_.omit({ ...params }, ["brands"]))}`);
                                    return;
                                }
                                history.push(`/products/warehouse-bill/history?${queryString.stringify({
                                    ...params,
                                    page: 1,
                                    brands: values?.map(item => item?.value)?.join(','),
                                })}`.replaceAll('%2C', ','));
                            }}
                        />
                    </div>
                    {(tabPage == "goods" && params?.warehouse_type != 2) && <div className="col-5 d-flex justify-content-end">
                        {!is_report_inventory ? <div style={{ display: 'flex', width: 'fit-content', position: 'relative', top: '-4px', marginLeft: 'auto', alignItems: 'center', padding: '7px', border: '1px solid #d9d9d9', borderRadius: '7px', cursor: 'pointer' }}>
                            <span className="mx-2">{formatMessage({ defaultMessage: 'Thời gian cập nhật báo cáo tồn gần nhất vào lúc: ' })}</span>
                            <span className="text-primary">{report_inventory_complete_at || '--'}</span>
                        </div> : <div style={{ display: 'flex', width: 'fit-content', position: 'relative', top: '-4px', marginLeft: 'auto', alignItems: 'center', padding: '7px', border: '1px solid #d9d9d9', borderRadius: '7px', cursor: 'pointer' }}>
                            <span className="mx-2">{formatMessage({ defaultMessage: 'Hệ thống đang chạy lại dữ liệu, Bạn vui lòng truy cập lại sau ít phút' })}</span>
                        </div>}
                    </div>}
                    {tabPage == "actions" ? (
                        <>
                            <div className="col-3" style={{ zIndex: 91 }}>
                                <ReSelectStandalone
                                    placeholder={formatMessage({ defaultMessage: "Loại" })}
                                    isClearable
                                    className="w-100"
                                    value={_.find(TYPE_HISTORY_TRANSACTION, (_item) => _item?.value == params?.type) || null}
                                    options={TYPE_HISTORY_TRANSACTION}
                                    onChange={(value) => {
                                        if (!value) {
                                            history.push(`/products/warehouse-bill/history?${queryString.stringify(_.omit({ ...params }, ["type"]))}`);
                                            return;
                                        }
                                        history.push(`/products/warehouse-bill/history?${queryString.stringify({ ...params, page: 1, type: value.value })}`);
                                    }}
                                />
                            </div>
                            <div className="col-2" style={{ zIndex: 90 }}>
                                <ReSelectStandalone
                                    placeholder={formatMessage({ defaultMessage: "Phát sinh từ" })}
                                    isClearable
                                    className="w-100"
                                    value={_.find(ACTOR_HISTORY_TRANSACTION, (_item) => _item?.value == params?.actor) || null}
                                    options={ACTOR_HISTORY_TRANSACTION}
                                    onChange={(value) => {
                                        if (!value) {
                                            history.push(`/products/warehouse-bill/history?${queryString.stringify(_.omit({ ...params }, ["actor"]))}`);
                                            return;
                                        }
                                        history.push(`/products/warehouse-bill/history?${queryString.stringify({ ...params, page: 1, actor: value.value })}`);
                                    }}
                                />
                            </div>
                        </>
                    ) : null}
                </div>
                <div className="row mb-4">
                    <div className="col-2 pr-0" style={{ zIndex: 88 }}>
                        <ReSelectStandalone
                            isFilter
                            className="w-100"
                            value={
                                _.find(
                                    tabPage == "goods" ? SEARCH_OPTIONS_HISTORY_BY_GOODS : SEARCH_OPTIONS_HISTORY,
                                    (_bill) => _bill?.value == params?.search_type
                                ) || (tabPage == "goods" ? SEARCH_OPTIONS_HISTORY_BY_GOODS[0] : SEARCH_OPTIONS_HISTORY[0])
                            }
                            options={_.map(
                                tabPage == "goods" ? SEARCH_OPTIONS_HISTORY_BY_GOODS : SEARCH_OPTIONS_HISTORY,
                                (_bill) => _.omit(_bill, ["placeholder"])
                            )}
                            onChange={(value) => {
                                history.push(`/products/warehouse-bill/history?${queryString.stringify({
                                    ...params,
                                    page: 1,
                                    search_type: value?.value,
                                })}`);
                            }}
                        />
                    </div>
                    <div className="col-5 pl-0 tw-pr-2">
                        <Input
                            type="text"
                            isFilterWithSelect
                            placeholder={formatMessage(
                                tabPage == 'goods'
                                    ? (_.find(SEARCH_OPTIONS_HISTORY_BY_GOODS, _bill => _bill.value == params?.search_type)?.placeholder || SEARCH_OPTIONS_HISTORY_BY_GOODS[0]?.placeholder)
                                    : (_.find(SEARCH_OPTIONS_HISTORY, _bill => _bill.value == params?.search_type)?.placeholder || SEARCH_OPTIONS_HISTORY[0]?.placeholder)
                            )}
                            leftIcon={SearchIcon}
                            size="default"
                            value={search || ""}
                            onChange={(e) => setSearch(e.target.value)}
                            onBlur={(e) => history.push(`/products/warehouse-bill/history?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
                            onKeyDown={(e) => e.keyCode === 13 && history.push(`/products/warehouse-bill/history?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
                        />
                    </div>
                    <div className="col-3" style={{ zIndex: 90 }}>
                        <ReSelectStandalone
                            placeholder={formatMessage({ defaultMessage: "Kho" })}
                            isClearable={tabPage != 'goods'}
                            className="w-100"
                            value={
                                _.find(
                                    _.map(warehouses, (_item) => ({ value: _item?.id, label: _item?.name })),
                                    (_item) => _item?.value == params?.warehouseId
                                ) || (tabPage == 'goods' && { value: defaultWarehouse?.id, label: defaultWarehouse?.name })
                            }
                            options={_.map(warehouses, (_item) => ({ value: _item?.id, label: _item?.name }))}
                            onChange={(value) => {
                                if (!value) {
                                    history.push(`/products/warehouse-bill/history?${queryString.stringify(_.omit({ ...params }, ["warehouseId"]))}`);
                                    return;
                                }
                                history.push(`/products/warehouse-bill/history?${queryString.stringify({
                                    ...params,
                                    page: 1,
                                    warehouseId: value.value,
                                })}`);
                            }}
                        />
                    </div>
                    {tabPage == 'goods' && (
                        <div className="col-2 d-flex justify-content-end tw-gap-2">
                            <AuthorizationWrapper keys={['warehouse_bill_history_export']}>
                                <Button variant="secondary" onClick={() => setOpenModal(true)}>
                                    {formatMessage({ defaultMessage: 'Xuất file' })}
                                </Button>
                                <Button variant="secondary" leftIcon={<HistoryRounded />} onClick={() => history.push("/products/history-export-tab-goods")} />
                            </AuthorizationWrapper>
                        </div>
                    )}
                    {tabPage == 'actions' && (
                        <div className="col-2 d-flex justify-content-end tw-gap-2">
                            <AuthorizationWrapper keys={['warehouse_bill_history_export']}>
                                <Button variant="secondary" onClick={() => setOpenModalExportActions(true)}>
                                    {formatMessage({ defaultMessage: 'Xuất file' })}
                                </Button>
                                <Button variant="secondary" leftIcon={<HistoryRounded />} onClick={() => history.push("/products/history-export-tab-actions")} />
                            </AuthorizationWrapper>
                        </div>
                    )}
                </div>
            </Card>
        </Fragment>
    );
};

export default memo(WarehouseBillHistoryFilter);
