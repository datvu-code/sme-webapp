import { useMutation, useQuery } from '@apollo/client';
import dayjs from 'dayjs';
import queryString from 'querystring';
import React, { Fragment, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import { useToasts } from 'react-toast-notifications';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import mutate_mktEndPromotion from '../../../../../graphql/mutate_mktEndPromotion';
import query_mktPromotionAggregate from '../../../../../graphql/query_mktPromotionAggregate';
import query_mktListPromotion from '../../../../../graphql/query_mktListPromotion';
import { ModalConformAction } from './component/Modals';
import mutate_mktDeletePromotion from '../../../../../graphql/mutate_mktDeletePromotion';
import { APPLY_MODE, PRIORITY, STATUS_FINISHED, STATUS_ONGOING, STATUS_UPCOMING, TAB_STATUS } from '../promotion-helper';
import { Dropdown } from 'react-bootstrap';
import { PROMOTION_TYPE } from '../promotion-helper';
import mutate_mktChangeActivePromotion from '../../../../../graphql/mutate_mktChangeActivePromotion';
import { LoadingDialog } from '../../../../../_metronic/_partials/controls';
import makeAnimated from "react-select/animated";
import mutate_mktChangePriorityPromotion from '../../../../../graphql/mutate_mktChangePriorityPromotion';
import { useSelector } from 'react-redux';
import { ReSelectStandalone, Tab, TableBasic } from '@/ui/common';
import { SwitchStandalone } from '@/ui/common/Switch';
import Card from '../../../../../ui/common/Card';


const getTimeStatus = (start, end) => {
    if (!start && !end) return "Đang diễn ra" // trường hợp không set thời gian nhưng bấm action kết thúc thì vẫn có end
    const now = dayjs().unix();

    if (end < now) return "Đã kết thúc"
    else if (start <= now && now <= end) return "Đang diễn ra"
    else if (start > now) return "Sắp diễn ra"
    return "--"
}

const TablePromotion = ({ loading = false, dataStore, filters }) => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { formatMessage } = useIntl()
    const animatedComponents = makeAnimated();
    const history = useHistory();
    const { addToast } = useToasts()
    const [confirmAction, setConfirmAction] = useState(null);
    const user = useSelector((state) => state.auth.user);

    const checkPermission = (key) => {
        if (user?.is_subuser == 0) return true;
        return !!user?.is_subuser && user?.permissions?.includes(key)
    }

    const [mutateFinish] = useMutation(mutate_mktEndPromotion, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListPromotion', 'mktPromotionAggregate'],
        onCompleted: (data) => {
            if (data?.mktEndPromotion) {
                if (data?.mktEndPromotion?.success == 1)
                    addToast(data?.mktEndPromotion?.message, { appearance: "success" })
                else addToast(data?.mktEndPromotion?.message, { appearance: "error" })
            }
            else addToast(formatMessage({ defaultMessage: "Kết thúc quy tắc thất bại." }), { appearance: "error" })
        },
        onError: (e) => {
            addToast(formatMessage({ defaultMessage: "Kết thúc quy tắc thất bại" }), { appearance: "error" })
        }
    })

    const [mutateStatus, { loading: loadingMutateStatus }] = useMutation(mutate_mktChangeActivePromotion, {
        awaitRefetchQueries: true,
        onCompleted: async (data) => {
            if (data?.mktChangeActivePromotion) {
                if (data?.mktChangeActivePromotion?.success == 1) {
                    addToast(data?.mktChangeActivePromotion?.message, {
                        appearance: "success",
                    });
                    // Refetch với variables hiện tại
                    await refetchListPromotion();
                    await refetchAggregate();
                }
                else
                    addToast(data?.mktChangeActivePromotion?.message, {
                        appearance: "error",
                    });
            } else
                addToast(
                    formatMessage({ defaultMessage: "Cập nhật trạng thái thất bại." }),
                    { appearance: "error" }
                );
        },
        onError: (e) => {
            addToast(formatMessage({ defaultMessage: "Cập nhật trạng thái thất bại." }), { appearance: "error" })
        }
    })

    const [mutatePriority] = useMutation(mutate_mktChangePriorityPromotion, {
        awaitRefetchQueries: true,
        refetchQueries: ["mktListPromotion", "mktPromotionAggregate"],
        onCompleted: (data) => {
            if (data?.mktChangePriorityPromotion) {
                if (data?.mktChangePriorityPromotion?.success == 1)
                    addToast(data?.mktChangePriorityPromotion?.message, {
                        appearance: "success",
                    });
                else
                    addToast(data?.mktChangePriorityPromotion?.message, {
                        appearance: "error",
                    });
            } else
                addToast(
                    formatMessage({ defaultMessage: "Cập nhật thứ tự ưu tiên thất bại" }),
                    { appearance: "error" }
                );
        },
        onError: (e) => {
            addToast(
                formatMessage({ defaultMessage: "Cập nhật thứ tự ưu tiên thất bại" }),
                { appearance: "error" }
            );
        },
    });

    const [mutateDelete] = useMutation(mutate_mktDeletePromotion, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListPromotion', 'mktPromotionAggregate'],
        onCompleted: (data) => {
            if (data?.mktDeletePromotion) {
                if (data?.mktDeletePromotion?.success == 1)
                    addToast(data?.mktDeletePromotion?.message, { appearance: "success" })
                else addToast(data?.mktDeletePromotion?.message, { appearance: "error" })
            }
            else addToast(formatMessage({ defaultMessage: "Xoá quy tắc thất bại." }), { appearance: "error" })
        },
        onError: (e) => {
            addToast(formatMessage({ defaultMessage: "Xoá quy tắc thất bại" }), { appearance: "error" })
        }
    })
    const page = useMemo(() => {
        try {
            let _page = Number(params?.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1;
        }
    }, [params?.page]);

    const limit = useMemo(() => {
        try {
            let _value = Number(params.limit)
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value)
            } else {
                return 25
            }
        } catch (error) {
            return 25
        }
    }, [params.limit]);

    const { data: listPromotion, loading: loadingGetData, refetch: refetchListPromotion } = useQuery(query_mktListPromotion, {
        variables: {
            search: filters,
            page: page,
            per_page: limit
        },
        fetchPolicy: "cache-and-network",
    });


    const _filters = JSON.parse(JSON.stringify(filters))
    if (!!_filters?.status) delete _filters.status;

    const { data: dataCount, refetch: refetchAggregate } = useQuery(query_mktPromotionAggregate, {
        variables: {
            search: _filters
        },
        fetchPolicy: "cache-and-network",
    })

    function formatTimestamp(timestamp) {
        const milliseconds = timestamp * 1000;

        const date = new Date(milliseconds);

        const day = ('0' + date.getDate()).slice(-2);
        const month = ('0' + (date.getMonth() + 1)).slice(-2);
        const year = date.getFullYear();

        const hours = ('0' + date.getHours()).slice(-2);
        const minutes = ('0' + date.getMinutes()).slice(-2);

        return `${day}/${month}/${year} ${hours}:${minutes}`;
    }


    const totalRecord = !filters?.status ?
        dataCount?.mktPromotionAggregate?.total :
        filters?.status == STATUS_UPCOMING ?
            dataCount?.mktPromotionAggregate?.count_upcoming :
            filters?.status == STATUS_ONGOING ?
                dataCount?.mktPromotionAggregate?.count_ongoing :
                filters?.status == STATUS_FINISHED ?
                    dataCount?.mktPromotionAggregate?.count_finished : 0

    const totalPage = Math.ceil(totalRecord / limit);

    const tabStatus = TAB_STATUS.map((_tab) => {
        const { title, status, sub } = _tab;
        const isAllTab = !status && sub.length == 0;
        const totalAll = dataCount?.mktPromotionAggregate?.total ?? 0;
        const totalByStatus = dataCount?.mktPromotionAggregate?.["count_" + status] ?? 0;

        const label = isAllTab ? (
            <>
                {title} ({totalAll})
            </>
        ) : (
            <>
                {title}
                <span className="ml-1">({totalByStatus})</span>
            </>
        );

        return {
            label,
            value: status,
            isActive: () => {
                return (
                    (params?.status === status) || (!params?.status && status === '')
                )
            },
            onClick: () => {
                history.push(`/marketing/promotion/list?${queryString.stringify({ ...params, page: 1, status })}`)
            }
        };
    });

    const columns = useMemo(() => [
        {
            title: formatMessage({ defaultMessage: 'Tên chương trình' }),
            key: 'name',
            width: '22%',
            align: 'left',
            render: (_, cp) => (
                <>
                    <p className="mb-1">{cp?.name}</p>
                    {cp?.code && <p className="mb-0 text-muted">{cp?.code}</p>}
                </>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Loại chương trình' }),
            key: 'type',
            width: '12%',
            align: 'left',
            render: (_, cp) => (
                <>
                    <p className="mb-1">{PROMOTION_TYPE.find(at => at.value == cp?.type)?.title || cp?.type}</p>
                    {cp?.type == 'gift' && cp?.apply_mode &&
                        <div
                            style={{ padding: '0 4px', margin: '4px 0', background: '#F3F6F9', borderRadius: '12px', fontSize: '10px', color: '#666', width: 'fit-content', fontStyle: 'italic' }}
                        >
                            {APPLY_MODE.find(am => am.value == cp?.apply_mode)?.label}
                        </div>}
                </>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Gian hàng' }),
            key: 'store',
            width: '18%',
            align: 'left',
            render: (_, cp, idx) => {
                if (cp?.cond_store_ids?.length > 1) {
                    return (
                        <div>
                            <div id={'multi-store-' + idx}>
                                <div className='tw-flex tw-items-center tw-justify-start'>
                                    <StoreIcon /> <span className='tw-ml-2'>{formatMessage({ defaultMessage: "Nhiều gian hàng" })}</span>
                                </div>
                                <div className='tw-flex tw-items-center tw-justify-start tw-text-primary tw-cursor-pointer tw-mt-2'
                                    onClick={() => {
                                        const multiEl = document.getElementById("multi-store-" + idx);
                                        const storesEl = document.getElementById("stores-" + idx);
                                        if (multiEl && storesEl) {
                                            multiEl.style.display = 'none';
                                            storesEl.style.display = 'block';
                                        }
                                    }}
                                >{formatMessage({ defaultMessage: "Xem thêm" })}</div>
                            </div>
                            <div id={'stores-' + idx} style={{ display: "none" }}>
                                <Stores ids={cp?.cond_store_ids} dataStore={dataStore} />
                                <div className='tw-flex tw-items-center tw-justify-start tw-text-primary tw-cursor-pointer tw-mt-2'
                                    onClick={() => {
                                        const multiEl = document.getElementById("multi-store-" + idx);
                                        const storesEl = document.getElementById("stores-" + idx);
                                        if (multiEl && storesEl) {
                                            storesEl.style.display = 'none';
                                            multiEl.style.display = 'block';
                                        }
                                    }}
                                >{formatMessage({ defaultMessage: "Ẩn bớt" })}</div>
                            </div>
                        </div>
                    );
                }
                if (cp?.cond_store_ids?.length == 1) {
                    return <Stores ids={cp?.cond_store_ids} dataStore={dataStore} />;
                }
                return <div style={{ textAlign: 'left' }}>--</div>;
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian' }),
            key: 'time',
            width: '12%',
            align: 'left',
            render: (_, cp) => (
                !!cp?.start_date ?
                    <>
                        <div style={{ textAlign: 'left' }}>{formatTimestamp(cp?.start_date)}</div>
                        <div style={{ textAlign: 'left' }}>{formatTimestamp(cp?.end_date)}</div>
                    </> : <div style={{ textAlign: "left" }}>--</div>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Trạng thái' }),
            key: 'status',
            width: '12%',
            align: 'left',
            render: (_, cp) => (
                <div className='tw-flex tw-flex-col tw-items-start tw-justify-start'>
                    <div className='tw-flex tw-items-center tw-justify-start'>
                        {cp?.type == 'gift' && (
                            <SwitchStandalone
                                name={`promotion-status-${cp?.id}`}
                                checked={!!cp?.status && cp?.status == 1}
                                size="default"
                                onChange={(nextChecked) => {
                                    if (!checkPermission('ups_marketing_list_update')) {
                                        addToast(formatMessage({ defaultMessage: "Bạn không có quyền thực hiện chức năng này" }), { appearance: "error" });
                                        return;
                                    }
                                    mutateStatus({
                                        variables: {
                                            promotion_id: cp?.id,
                                            new_status: nextChecked ? 1 : 0,
                                        },
                                    });
                                }}
                            />
                        )}
                    </div>
                    <span style={{ color: cp?.color_status }}>{cp?.text_status}</span>
                </div>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Thứ tự ưu tiên' }),
            key: 'priority',
            width: '12%',
            align: 'left',
            render: (_, cp) => (
                !!cp?.status && cp?.apply_mode == "priority" && cp?.type == 'gift' ? (
                    <div style={{ width: '60%' }}>
                        <ReSelectStandalone
                            options={PRIORITY}
                            placeholder={""}
                            value={PRIORITY.find((p) => p.value == cp?.priority)}
                            onChange={(value) => {
                                if (!checkPermission('ups_marketing_list_update')) {
                                    addToast(formatMessage({ defaultMessage: "Bạn không có quyền thực hiện chức năng này" }), { appearance: "error" })
                                    return;
                                }
                                mutatePriority({
                                    variables: {
                                        promotion_id: cp?.id,
                                        new_priority: value.value,
                                    },
                                });
                            }}
                        />
                    </div>
                ) : null
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            key: 'action',
            width: '10%',
            align: 'left',
            render: (_, cp) => (
                <PromotionAction promotion={cp} callback={(action) => {
                    setConfirmAction(action)
                }} />
            ),
        },
    ], [
        formatMessage,
        dataStore,
        animatedComponents,
        addToast,
        checkPermission,
        mutateStatus,
        mutatePriority,
    ]);

    return (
        <>
            <Card isCardInline style={{ position: 'sticky', top: 60, zIndex: 1 }}>
                <LoadingDialog show={loadingMutateStatus || loadingGetData} />
                <Tab tabs={tabStatus} />
            </Card>
            <div>
                <TableBasic
                    columns={columns}
                    data={listPromotion?.mktListPromotion || []}
                    loading={loading || loadingGetData}
                    emptyMessage={formatMessage({ defaultMessage: 'Không tìm thấy chương trình phù hợp' })}
                    tableStyle={{ fontSize: 14 }}
                    rowKey="id"
                    headerSticky={true}
                    headerStickyTop={135}
                    pagination={{
                        page,
                        totalPage,
                        limit,
                        totalRecord,
                        count: listPromotion?.mktListPromotion?.length || 0,
                        loading: loading || loadingGetData,
                        basePath: '/marketing/promotion/list',
                    }}
                />

                {confirmAction && <ModalConformAction action={confirmAction} onHide={(e) => {
                    if (!!e) {
                        if (confirmAction?.action == 'delete') {
                            mutateDelete({
                                variables: {
                                    id: confirmAction?.promotionId
                                }
                            })
                        }
                        else if (confirmAction?.action == 'finish') {
                            mutateFinish({
                                variables: {
                                    id: confirmAction?.promotionId
                                }
                            })
                        }
                    }
                    setConfirmAction(null)
                }} />}
            </div>
        </>
    )
}

const Stores = ({ ids = [], dataStore }) => {
    return <div>
        {ids?.map((store_id, idx) => {
            const store = dataStore?.sc_stores?.find(s => s?.id == store_id);
            if (!store) return null;
            const channel_code = store?.connector_channel_code;
            const channel = dataStore?.op_connector_channels?.find(c => c?.code == channel_code)
            return <div key={idx} className='tw-flex tw-items-center tw-justify-start'>
                {channel?.logo_asset_url && <img src={channel?.logo_asset_url} alt="" style={{ width: 18, height: 18, marginRight: 4 }} />}
                {store?.name}
            </div>
        })}
    </div>
}

const StoreIcon = () => <svg width="16" height="17" viewBox="0 0 16 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.6584 3.36789H14.6112C14.9426 3.36789 15.2112 3.63652 15.2112 3.96789V15.4C15.2112 15.7314 14.9426 16 14.6112 16H1.60005C1.26868 16 1.00005 15.7314 1.00005 15.4V3.96789C1.00005 3.63651 1.26868 3.36789 1.60005 3.36789H4.55284" stroke="black" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M11.5421 4.06513L11.6419 3.46645C11.6528 3.40114 11.6528 3.33448 11.6419 3.26917L11.5421 2.67049C11.3814 1.70611 10.547 0.999286 9.56932 0.999286H6.64177C5.66409 0.999286 4.82971 1.70611 4.66898 2.67049L4.5692 3.26917C4.55832 3.33448 4.55832 3.40114 4.5692 3.46645L4.66898 4.06513C4.82971 5.0295 5.66409 5.73633 6.64177 5.73633H9.56932C10.547 5.73633 11.3814 5.0295 11.5421 4.06513Z" stroke="black" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M4.15808 12.8418L12.0532 12.8418" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
</svg>

const PromotionAction = ({ promotion, callback }) => {
    const { formatMessage } = useIntl()
    const isON = !!promotion?.status;
    const timeStatus = getTimeStatus(promotion?.start_date, promotion?.end_date)
    const isUpcoming = timeStatus == "Sắp diễn ra"
    const isOnGoing = timeStatus == 'Đang diễn ra';
    const isFinished = timeStatus == 'Đã kết thúc'
    return (
        <Dropdown drop='down' >
            <AuthorizationWrapper keys={['ups_marketing_list_update']}>
                <Dropdown.Toggle className='btn-outline-secondary' style={{ margin: 0, display: "inline-block" }}>
                    {formatMessage({ defaultMessage: 'Chọn' })}
                </Dropdown.Toggle>
            </AuthorizationWrapper>

            <Dropdown.Menu>
                {isUpcoming && <Dropdown.Item
                    className="mb-1 d-flex"
                    onClick={e => {
                        e.preventDefault();
                        if (promotion?.type == "voucher") {
                            window.open(`/marketing/promotion/edit-voucher/${promotion?.id}`, '_blank')
                        }
                        if (promotion?.type == "gift") {
                            window.open(`/marketing/promotion/edit-gift-campaign/${promotion?.id}`, '_blank')
                        }
                    }} >
                    {formatMessage({ defaultMessage: 'Sửa' })}
                </Dropdown.Item>}
                {isOnGoing && <Dropdown.Item
                    className="mb-1 d-flex"
                    onClick={e => {
                        e.preventDefault();
                        callback({ action: 'finish', promotionId: promotion?.id })
                    }} >
                    {formatMessage({ defaultMessage: 'Kết thúc' })}
                </Dropdown.Item>}
                {isUpcoming && <Dropdown.Item
                    className="mb-1 d-flex"
                    onClick={e => {
                        e.preventDefault();
                        callback({ action: 'delete', promotionId: promotion?.id })
                    }} >
                    {formatMessage({ defaultMessage: 'Xoá' })}
                </Dropdown.Item>}
                {(isFinished || isOnGoing) && <Dropdown.Item
                    className="mb-1 d-flex"
                    onClick={e => {
                        e.preventDefault();
                        if (promotion?.type == "voucher") {
                            window.open(`/marketing/promotion/detail-voucher/${promotion?.id}`, '_blank')
                        }
                        if (promotion?.type == "gift") {
                            window.open(`/marketing/promotion/gift-campaign/${promotion?.id}`, '_blank')
                        }
                    }} >
                    {formatMessage({ defaultMessage: 'Xem chi tiết' })}
                </Dropdown.Item>}
                <Dropdown.Item
                    className="mb-1 d-flex"
                    onClick={e => {
                        e.preventDefault();
                        if (promotion?.type == "voucher") {
                            window.open(`/marketing/promotion/create-voucher?copy=${promotion?.id}`, '_blank')
                        }
                        if (promotion?.type == "gift") {
                            window.open(`/marketing/promotion/create-gift-campaign?copy=${promotion?.id}`, '_blank')
                        }
                    }} >
                    {formatMessage({ defaultMessage: 'Sao chép' })}
                </Dropdown.Item>
            </Dropdown.Menu>
        </Dropdown>
    )
}
export default TablePromotion

const data = {
    "mktListPromotion": [
        {
            "act_add_gift_type": "one",
            "act_is_multiple": 0,
            "act_same_reward": 0,
            "act_type": "fixed",
            "apply_type": "priority",
            "check_stock": 0,
            "cond_by_item": 1,
            "cond_connector_channel_code": [
                "shoppe",
                "lazada",
                "upbase"
            ],
            "end_date": "2024-12-30 02:03:00",
            "cond_max_price": null,
            "cond_min_price": 100000,
            "start_date": "2024-12-01 02:03:00",
            "cond_store_ids": [
                563,
                566
            ],
            "created_at": "2024-12-27 09:57:18",
            "id": 11,
            "name": "Cố định - Bất kỳ - ưu tiên- Không check tồn",
            "priority": null,
            "sme_id": 250,
            "status": 0,
            "updated_at": "2024-12-27 17:10:46",
            "__typename": "GiftPromotion"
        }
    ]
}