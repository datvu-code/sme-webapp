import React, { memo, useMemo, useState, useLayoutEffect } from "react";
import queryString from 'querystring';
import { useLocation } from 'react-router-dom';
import OrderFilter from "./filter/OrderFilter";
import OrderTable from "./OrderTable/index";
import FailDeliveryActionBar from "./FailDeliveryActionBar";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";
import { Helmet } from 'react-helmet-async';
import { useSubheader } from "../../../../_metronic/layout";
import mutate_coReloadOrder from "../../../../graphql/mutate_coReloadOrder";
import { useToasts } from "react-toast-notifications";
import { useMutation, useQuery } from "@apollo/client";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import OrderReturnTabs from "../refund-order/OrderRefundTabs";
import { STATUS_FAIL_DELIVERY_ORDER } from "../OrderUIHelpers";
import { useIntl } from "react-intl";
import { Alert } from "@/ui/common";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import dayjs from "dayjs";
import query_sme_catalog_stores from "../../../../graphql/query_sme_catalog_stores";

export default memo(() => {
    const { formatMessage } = useIntl()
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const currentChannel = params?.channel || '';
    const { setBreadcrumbs } = useSubheader()
    const [loading, setLoading] = useState(false)
    const [valueRangeTime, setValueRangeTime] = useState(null);
    const { addToast } = useToasts();


    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Xử lý trả hàng' }),
            },
        ])
    }, []);
    const [ids, setIds] = useState([]);
    const [searchType, setSearchType] = useState();
    useMemo(() => {
        if (!!params?.is_old_order) {
            setValueRangeTime([
                new Date(dayjs().subtract(119, "day").startOf("day")),
                new Date(dayjs().subtract(90, "day").endOf("day")),
            ]);
        } else {
            setValueRangeTime(null);
        }
    }, [params?.is_old_order]);

    const range_time = useMemo(
        () => {
            try {
                if (!params.gt || !params.lt) {
                    if (valueRangeTime?.length > 0 && !!params?.is_old_order) {
                        return {
                            range_time: [
                                dayjs().subtract(119, "day").startOf("day").unix(),
                                dayjs().subtract(90, "day").endOf("day").unix()
                            ]
                        }
                    } else {
                        return {}
                    }
                };

                return {
                    range_time: [
                        Number(params?.gt),
                        Number(params?.lt)
                    ]
                }
            } catch (error) {
                return {}
            }
        }, [params?.gt, params?.lt, params?.is_old_order, valueRangeTime]
    );

    const list_warehouse_import = useMemo(() => {
        if (!params.processed_warehouse) return [];
        return {
            list_warehouse_import: params.processed_warehouse?.split(',')?.map(wh => +wh)
        }
    }, [params.processed_warehouse]);

    const list_warehouse_export = useMemo(() => {
        if (!params?.list_warehouse_export) return [];
        return {
            list_warehouse_export: params?.list_warehouse_export?.split(',')?.map(wh => +wh)
        }
    }, [params?.list_warehouse_export])

    const q = useMemo(
        () => {
            setSearchType(params.search_type)
            return params.q
        }, [params.q]
    );

    const stores = useMemo(() => {
        if (!params.stores) return {};
        return {
            list_store: params.stores?.split(',').map(function (x) {
                return parseInt(x);
            })
        }
    }, [params.stores]);

    const channel = useMemo(() => {
        if (!params.channel) return {};
        return { connector_channel_code: params.channel?.split(',') }
    }, [params.channel]);



    const logistic_fail = useMemo(
        () => {
            if (!params.logistic_fail) return STATUS_FAIL_DELIVERY_ORDER[0].status;
            return params.logistic_fail
        }, [params.logistic_fail]
    );

    const payments = useMemo(
        () => {
            if (!params.payments) return {};
            return { payments: params.payments?.split(',') }
        }, [params.payments]
    );

    const filter_map_sme = useMemo(
        () => {
            if (!params.filter_map_sme) return {};
            return { filter_map_sme: Number(params.filter_map_sme) }
        }, [params.filter_map_sme]
    );

    const list_source = useMemo(
        () => {
            if (!params.list_source) return {};

            return { list_source: params.list_source?.split(',') }
        }, [params.list_source]
    );

    const is_old_order = useMemo(() => {
        if (!params.is_old_order) return {};

        return { is_old_order: Number(params?.is_old_order) }
    }, [params.is_old_order]);

    const return_process_status = useMemo(
        () => {
            if (!params.return_process_status) return null;
            return { return_process_status: params.return_process_status };
        }, [params.return_process_status]
    );

    const import_type = useMemo(
        () => {
            if (!params?.import_type) return {};
            return { import_type: params?.import_type?.split(',')?.map(type => Number(type)) }
        }, [params?.import_type]
    );

    const list_dispute_status = useMemo(() => {
        if (params?.list_dispute_status === undefined || params?.list_dispute_status === null) return {};
        const parts = params.list_dispute_status.split(',').map((s) => s?.trim());
        const mapped = parts.map((v) => (v === '' || v === 'not_dispute' ? null : v));
        if (!mapped.length) return {};
        return { list_dispute_status: mapped };
    }, [params?.list_dispute_status]);

    const damaged_status = useMemo(() => {
        if (params?.is_damaged != null && params?.is_damaged !== '') return { is_damaged: Number(params?.is_damaged) };
        return {};
    }, [params?.is_damaged]);

    const list_cancel_reason = useMemo(() => {
        if (!params?.reason_return) return {};
        return {
            list_cancel_reason: params.reason_return.split(',').map((s) => s?.trim()).filter(Boolean),
        };
    }, [params?.reason_return]);

    const near_dispute_deadlines = useMemo(() => {
        if (params?.near_dispute_deadlines === undefined || params?.near_dispute_deadlines === null || params?.near_dispute_deadlines === '') return {};
        return { near_dispute_deadlines: Number(params?.near_dispute_deadlines) };
    }, [params?.near_dispute_deadlines]);

    const sme_cancel_reason_types = useMemo(() => {
        if (!params?.sme_cancel_reason_types) return {};
        return {
            sme_cancel_reason_types: params?.sme_cancel_reason_types
                ?.split(',')
                ?.map((type) => Number(type))
                ?.filter((type) => !Number.isNaN(type)),
        };
    }, [params?.sme_cancel_reason_types]);

    const list_condition_code = useMemo(() => {
        if (!params?.list_condition_code) return {};
        return {
            list_condition_code: params?.list_condition_code
                ?.split(',')
                ?.map((code) => code?.trim())
                ?.filter(Boolean),
        };
    }, [params?.list_condition_code]);

    const search_type = useMemo(
        () => {
            let _search_type = params.search_type
            if (q) {
                setSearchType(_search_type)
            }
        }, [params.search_type]
    );

    const searchTypeDate = useMemo(() => {
        if (!params?.gt || !params?.lt) return null
        if (!params?.search_type_date) {
            return "order_at"
        }

        return params?.search_type_date
    }, [params?.search_type_date, params?.gt, params?.lt])


    let whereCondition = useMemo(
        () => {
            setIds([])
            return {
                logistic_fail: logistic_fail ? [logistic_fail] : [],
                ...range_time,
                ...payments,
                ...list_warehouse_import,
                ...list_warehouse_export,
                ...filter_map_sme,
                ...stores,
                q: q,
                search_type: searchType ?? 'ref_order_id',
                search_time_type: searchTypeDate ?? 'order_at',
                ...channel,
                is_connected: 1,
                ...is_old_order,
                ...import_type,
                ...return_process_status,
                ...list_source,
                ...list_dispute_status,
                ...damaged_status,
                ...list_cancel_reason,
                ...near_dispute_deadlines,
                ...sme_cancel_reason_types,
                ...list_condition_code,
            }
        }, [logistic_fail, list_warehouse_import, return_process_status, stores, currentChannel, range_time, q, searchType, payments, return_process_status, import_type, searchTypeDate, filter_map_sme, is_old_order, list_source, list_warehouse_export, list_dispute_status, damaged_status, list_cancel_reason, near_dispute_deadlines, sme_cancel_reason_types, list_condition_code]
    );
    const { data: dataWarehouse } = useQuery(query_sme_catalog_stores, {
        fetchPolicy: "cache-and-network",
    });
    const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network',
        variables: { context: 'order' }
    });

    const [mutate, { loading: loadingCoReloadOrder }] = useMutation(mutate_coReloadOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetFailDeliveryOrders'],
        onCompleted: () => {
            setIds([]);
        }
    });

    const coReloadOrder = async (idsOrder) => {
        let variables = {
            list_sc_order_id: idsOrder,
        }

        let { data } = await mutate({
            variables: variables
        })
        if (data?.coReloadOrder?.success) {
            addToast(formatMessage({ defaultMessage: 'Đơn hàng tải lại thành công' }), { appearance: 'success' });
        } else {
            addToast(formatMessage({ defaultMessage: 'Đơn hàng tải lại thất bại' }), { appearance: 'error' });
        }
    }

    const pxSticky = useMemo(
        () => {
            if (['packing', 'pending', 'connector_channel_error', 'warehouse_error_code'].includes(params.type)) {
                return 45
            }
            return 0

        }, [params.type]
    );

    const [currentChannels, channelsActive, currentStores, optionsStores] = useMemo(() => {
        const channels = dataStore?.op_connector_channels
        const stores = dataStore?.sc_stores
        const channelsActive = channels?.filter(store => ({ channelsActive: stores?.some(sa => sa?.connector_channel_code === store?.code) }));
        let _optionsChannel = channelsActive?.map(_channel => ({
            label: _channel?.name,
            logo: _channel?.logo_asset_url,
            value: _channel?.code
        })) || [];

        let __optionsStores = stores?.flatMap(_store => {
            const channelParams = params?.channel ? params?.channel?.split(',') : null
            const channel = _optionsChannel?.find(cn => cn?.value == _store?.connector_channel_code)
            if (!channelParams) {

                return {
                    label: _store?.name,
                    logo: channel?.logo,
                    value: _store?.id,
                    channel: channel?.value
                }
            }
            if (channelParams?.includes(_store?.connector_channel_code)) {
                return {
                    label: _store?.name,
                    logo: channel?.logo,
                    value: _store?.id,
                    channel: channel?.value
                }
            }
            return []
        })

        let _currentChannel = !!params?.channel ? _optionsChannel?.filter(_channel => !!_channel?.value && params?.channel?.split(',').some(_param => _param == _channel.value)) : [];
        let _currentStores = !!params?.stores ? __optionsStores?.filter(_stores => !!_stores?.value && params?.stores?.split(',').some(_param => _param == _stores.value)) : [];

        return [_currentChannel, _optionsChannel, _currentStores, __optionsStores];
    }, [dataStore, params.stores, params.channel]);


    return (
        <div className="tw-flex tw-flex-col tw-gap-4">
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: 'Xử lý trả hàng' }) + " - UpS"}
                defaultTitle={formatMessage({ defaultMessage: 'Xử lý trả hàng' }) + " - UpS"}
            >
                <meta name="description" content={formatMessage({ defaultMessage: 'Xử lý trả hàng' }) + " - UpS"} />
            </Helmet>

            {<LoadingDialog show={loading || loadingCoReloadOrder} />}

            <div className="tw-mt-2">
                <Alert
                    type="info"
                    isNoBorder
                    message={formatMessage({ defaultMessage: 'Các đơn hàng có thời gian hơn 90 ngày sẽ được chuyển vào Lịch sử và không thể xử lý được nữa.' })}
                />
            </div>
            <OrderReturnTabs />

            <div className="tw-w-full tw-bg-white tw-rounded-lg tw-shadow-sm tw-border tw-border-gray-200">
                <div className="tw-p-4">
                    <OrderFilter
                        dataWarehouse={dataWarehouse?.smeWarehouse?.data || []}
                        channelAndStores={{ currentChannels, channelsActive, currentStores, optionsStores, loadingStore }}
                        valueRangeTime={valueRangeTime}
                        setValueRangeTime={setValueRangeTime}
                        ids={ids}
                        whereCondition={whereCondition}
                        coReloadOrder={coReloadOrder}
                        pxSticky={pxSticky}
                        dataStore={dataStore}
                        loadingStore={loadingStore}
                        showActionBar={false}
                    />
                </div>
            </div>

            <div className="tw-w-full tw-bg-white tw-rounded-lg tw-shadow-sm tw-border tw-border-gray-200"
             style={{
                position: 'sticky',
                top: 60,
                zIndex: 93,
                // borderRadius: '8px 8px 0 0',
            }}>
                <div className="tw-p-4">
                    <FailDeliveryActionBar
                        ids={ids}
                        setIds={setIds}
                        coReloadOrder={coReloadOrder}
                        whereCondition={whereCondition}
                    />
                </div>
            </div>

            <OrderTable
                ids={ids}
                setIds={setIds}
                whereCondition={whereCondition}
                coReloadOrder={coReloadOrder}
                pxSticky={pxSticky}
                dataStore={dataStore}
                loadingStore={loadingStore}
            />

            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: 'smooth'
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '}></SVG>
                </span>{" "}
            </div>
        </div>
    )
});
