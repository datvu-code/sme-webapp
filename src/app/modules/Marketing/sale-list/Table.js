import React, { useMemo, memo, useState, useCallback, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { useLocation } from "react-router-dom";
import queryString from 'querystring';
import { useIntl } from 'react-intl'
import { useToasts } from 'react-toast-notifications';
import mutate_mktDeleteCampaign from "../../../../graphql/mutate_mktDeleteCampaign";
import mutate_mktApprovedCampaign from "../../../../graphql/mutate_mktApprovedCampaign";
import mutate_mktLoadCampaign from "../../../../graphql/mutate_mktLoadCampaign";
import mutate_mktEndCampaign from "../../../../graphql/mutate_mktEndCampaign";
import { useHistory } from 'react-router-dom';
import ReloadCampaign from "../ReloadCampaign";
import ModalReloadResult from "../dialog/ModalReloadResult";
import mutate_mktRetrySyncCampaign from "../../../../graphql/mutate_mktRetrySyncCampaign";
import LoadingDialog from "../../FrameImage/LoadingDialog";
import query_mktListCampaign from "../../../../graphql/query_mktListCampaign";
import { DropdownWrapper, TableBasic } from "../../../../ui/common";
import { ModalConfirmDelete, ModalConfirmEnd } from "./Modals";
import SaleListHeader from "./SaleListHeader";
import { buildSaleListColumns } from "./SaleListTableColumns";
import Card from "../../../../ui/common/Card";

const Table = memo(({ limit, page, variables, setDataResultsApprove, whereCondition }) => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { formatMessage } = useIntl()
    const { addToast } = useToasts();
    const [openModalDelete, setOpenModalDelete] = useState(false)
    const [endModal, setEndModal] = useState(false)
    const [ids, setIds] = useState([])
    const [deleteItem, setDeleteItem] = useState(null)
    const [endItem, setEndItem] = useState(null)

    const [totalCampaignSuccess, setTotalCampaignSuccess] = useState(0);
    const [totalCampaignError, setTotalCampaignError] = useState(0);
    const [totalInprogress, setTotalInprogress] = useState(0);
    const [loadingInprogress, setLoadingInprogress] = useState(false);
    const [dataResults, setDataResults] = useState(null);
    const history = useHistory()
    const headerRef = useRef(null);
    const [headerStickyTop, setHeaderStickyTop] = useState(167);

    const { data: dataListCampaign, loading: loadingDataListCampaign, refetch: refetchListCampaign, error: errorListCampaign } = useQuery(query_mktListCampaign, {
        variables,
        fetchPolicy: 'cache-and-network',
    });

    const { error, loading, refetch, dataCampaign, count, dataStore, dataChannel } = useMemo(() => {
        const dataCampaign = dataListCampaign?.mktListCampaign?.map(item => item)
        const dataStore = dataListCampaign?.sc_stores
        const dataChannel = dataListCampaign?.op_connector_channels
        return {
            error: errorListCampaign,
            loading: loadingDataListCampaign,
            refetch: refetchListCampaign,
            dataCampaign,
            count: dataListCampaign?.mktCampaignAggregate?.count,
            dataStore,
            dataChannel
        }
    }, [dataListCampaign, loadingDataListCampaign, errorListCampaign])

    useEffect(() => {
        setIds([])
    }, [params?.type])

    useEffect(() => {
        if (headerRef?.current) {
            const rect = headerRef.current.getBoundingClientRect();
            if (rect?.height) {
                setHeaderStickyTop(91 + rect.height);
            }
        }
    }, [params?.type, ids?.length]);

    let totalRecord = count || 0;
    let totalPage = Math.ceil(totalRecord / limit);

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

    const [deleteCampaign] = useMutation(mutate_mktDeleteCampaign, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListCampaign', 'mktCampaignAggregate']
    });


    const [approvedCampaign, { loading: loadingApprovedCampaign }] = useMutation(mutate_mktApprovedCampaign, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListCampaign', 'mktCampaignAggregate']
    });

    const [retryCampaign, { loading: loadingRetryCampaign }] = useMutation(mutate_mktRetrySyncCampaign, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListCampaign', 'mktCampaignAggregate']
    });

    const [endCampaign, { loading: loadingEndCampaign }] = useMutation(mutate_mktEndCampaign, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListCampaign', 'mktCampaignAggregate']
    })

    const [mktLoadCampaign, { loading: loadingLoadCampaign }] = useMutation(mutate_mktLoadCampaign, {
        awaitRefetchQueries: true,
    });

    const handleDeleteCampaign = async () => {
        const { data } = await deleteCampaign({
            variables: {
                list_campaign_id: [+deleteItem]
            }
        })
        setDeleteItem(null);
        setOpenModalDelete(false)
        if (!!data?.mktDeleteCampaign?.success) {
            addToast(formatMessage({ defaultMessage: 'Xoá chương trình khuyến mại thành công' }), { appearance: "success" });
        } else {
            addToast(data?.mktDeleteCampaign?.message, { appearance: "error" });
        }
    }

    const handleEndCampaign = async () => {
        const { data } = await endCampaign({
            variables: {
                list_campaign_id: [+endItem]
            }
        })
        if (!!data?.mktEndCampaign?.success) {
            addToast(formatMessage({ defaultMessage: 'Kết thúc chương trình khuyến mại thành công' }), { appearance: "success" });
        } else {
            addToast(data?.mktEndCampaign?.message, { appearance: "error" });
        }
        setEndItem(null);
        setEndModal(false)
    }

    const handleRetryCampaign = async (id) => {
        const { data } = await retryCampaign({
            variables: {
                list_campaign_id: id
            }
        })
        if (!!data?.mktRetrySyncCampaign?.success) {
            addToast(formatMessage({ defaultMessage: 'Đồng bộ chương trình khuyến mại thành công' }), { appearance: "success" });
        } else {
            addToast(data?.mktRetrySyncCampaign?.message, { appearance: "error" });
        }
    }

    const onSetDataResult = useCallback((result) => {
        setIds([]);
        setTotalInprogress(0);
        setLoadingInprogress(false);
        setTotalCampaignSuccess(0);
        setTotalCampaignError(0);
        setDataResults(result);
    }, []);

    const handleApprovedCampaign = async (_ids, action, isAll = false) => {
        setIds([])
        const { data } = await approvedCampaign({
            variables: {
                list_campaign_id: _ids
            }
        })

        if (!!data?.mktApprovedCampaign) {
            if (!!data?.mktApprovedCampaign?.success) {
                if (isAll) {
                    setDataResultsApprove({
                        total_fail: data?.mktApprovedCampaign?.list_error?.length ?? 0,
                        total: data?.mktApprovedCampaign?.total ?? 0,
                        list_fail: data?.mktApprovedCampaign?.list_error ?? []
                    })
                }
                addToast(formatMessage({ defaultMessage: 'Duyệt chương trình khuyến mại thành công' }), { appearance: "success" });
            } else {
                addToast(data?.mktApprovedCampaign?.message, { appearance: "error" });
            }
        }
        else {
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra' }), { appearance: "error" });
        }
    }

    const onReloadCampain = async (ids, count = 0, totalSuccess = 0, totalFail = 0) => {
        const result = {
            total_success: totalSuccess,
            total_fail: totalFail
        };

        const dataHandeling = ids[count]
        const dataRemaning = ids?.slice(count);
        try {
            setTotalInprogress(dataRemaning?.length);
            setLoadingInprogress(true);

            if (!dataHandeling?.id) {
                refetch()
                onSetDataResult(result);
                return;
            }
            const { data } = await mktLoadCampaign({
                variables: {
                    id: dataHandeling?.id
                }
            });

            if (data?.mktLoadCampaign?.success) {
                totalSuccess += 1;
                setTotalCampaignSuccess(totalSuccess);
            } else {
                totalFail += 1;
                setTotalCampaignError(totalFail);
            }

            onReloadCampain(ids, count + 1, totalSuccess, totalFail);
        } catch (error) {
            onSetDataResult(result)
        }
    };

    const showCheckbox = useMemo(() => {
        return ['coming_soon', 'happening', 'finished', 'sync_error', 'pending'].includes(params?.type);
    }, [params?.type]);

    const isSelectAll = useMemo(() => {
        return ids?.length > 0 && (ids?.filter(x => dataCampaign?.some(campaign => campaign.id === x.id))?.length == dataCampaign?.length);
    }, [ids, dataCampaign]);

    const columns = useMemo(() => {
        return buildSaleListColumns({
            formatMessage,
            showCheckbox,
            isSelectAll,
            ids,
            setIds,
            dataCampaign,
            dataStore,
            dataChannel,
            params,
            addToast,
            history,
            handleRetryCampaign,
            handleApprovedCampaign,
            mktLoadCampaign,
            setOpenModalDelete,
            setDeleteItem,
            setEndModal,
            setEndItem,
            formatTimestamp,
        });
    }, [
        formatMessage,
        showCheckbox,
        isSelectAll,
        ids,
        dataCampaign,
        dataStore,
        dataChannel,
        params,
        addToast,
        history,
        handleRetryCampaign,
        handleApprovedCampaign,
        mktLoadCampaign,
        setOpenModalDelete,
        setDeleteItem,
        setEndModal,
        setEndItem,
    ]);

    return (
        <>
            {params?.type == 'syncing' && <div className="d-flex align-items-center tw-p-4 tw-pb-0">
                <svg xmlns="http://www.w3.org/2000/svg" color="#00DB6D" width="16" height="16" fill="currentColor" className="bi bi-lightbulb mr-2" viewBox="0 0 16 16">
                    <path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6zm6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1z" />
                </svg>
                <span className="fs-14" style={{ color: '#00DB6D' }}>
                    {formatMessage({ defaultMessage: 'Vui lòng tải lại trang để cập nhật trạng thái mới nhất' })}
                </span>
            </div>}

            <ModalConfirmDelete
                show={openModalDelete}
                onHide={() => {
                    setOpenModalDelete(false);
                    setDeleteItem(null);
                }}
                onConfirm={handleDeleteCampaign}
            />

            <ModalConfirmEnd
                show={endModal}
                onHide={() => {
                    setEndModal(false);
                    setEndItem(null);
                }}
                onConfirm={handleEndCampaign}
            />

            <LoadingDialog show={loadingApprovedCampaign || loadingEndCampaign || loadingRetryCampaign || loadingLoadCampaign} />
            <ReloadCampaign
                show={loadingInprogress}
                total={ids?.length}
                totalInprogress={totalInprogress}
                totalCampaignError={totalCampaignError}
                totalCampaignSuccess={totalCampaignSuccess}
            />
            <ModalReloadResult
                dataResults={dataResults}
                onHide={() => setDataResults(null)}
            />

            <Card isCardInline style={{ position: 'sticky', top: 60, zIndex: 3 }}>
                <div ref={headerRef}>
                    {['coming_soon', 'happening', 'finished', 'sync_error', 'pending'].includes(params?.type) && (
                        <>
                            <div className="d-flex align-items-center tw-pb-4">
                                <DropdownWrapper
                                    variant="secondary"
                                    toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                                    toggleProps={{
                                        disabled: !ids.length,
                                    }}
                                    options={[
                                        {
                                            condition: params?.type != 'pending',
                                            label: formatMessage({ defaultMessage: "Tải lại" }),
                                            onClick: () => onReloadCampain(ids)
                                        },
                                        {
                                            condition: params?.type == 'pending',
                                            label: formatMessage({ defaultMessage: "Duyệt" }),
                                            onClick: () => handleApprovedCampaign(ids?.map(_ => +_?.id), 'approve', true)
                                        },
                                        {
                                            condition: params?.type == 'sync_error',
                                            authKeys: ['marketing_list_update'],
                                            label: formatMessage({ defaultMessage: "Đồng bộ lại" }),
                                            onClick: () => handleRetryCampaign(ids?.map(_ => +_?.id))
                                        },
                                    ]}
                                />
                                <div className="tw-ml-4" style={{ fontSize: 14 }}>
                                    {formatMessage({ defaultMessage: "Đã chọn:" })} <span className={ids?.length ? 'tw-text-primary' : ''}>{ids?.length}{'  '}{formatMessage({ defaultMessage: "chương trình khuyến mại" })}</span>
                                </div>
                            </div>
                        </>
                    )}
                    <SaleListHeader whereCondition={whereCondition} />
                </div>
            </Card>

            <TableBasic
                columns={columns}
                data={dataCampaign || []}
                loading={loading}
                error={error}
                refetch={refetch}
                headerSticky={true}
                headerStickyTop={headerStickyTop}
                emptyMessage={formatMessage({ defaultMessage: 'Không tìm thấy chương trình khuyến mãi phù hợp' })}
                pagination={!error ? {
                    page,
                    totalPage,
                    limit,
                    totalRecord,
                    count: (dataCampaign || [])?.length,
                    loading,
                    basePath: '/marketing/sale-list',
                } : undefined}
            // headerStickyTop={!params?.type || params?.type == 'pending' ? 145 : 188}
            // headerSticky
            />
        </>
    )
});

export default Table;