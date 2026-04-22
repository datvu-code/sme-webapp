import React, { useMemo, useState } from 'react'
import CountRating from './CountRating';
import { useIntl } from 'react-intl'
import { SUBTAB, CHILDREN_TAB } from './constants';
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useToasts } from 'react-toast-notifications';
import FeedBackDialog from './dialogs/FeedBackDialog';
import { ResultFeedBackDialog } from './dialogs/ResultFeedBackDialog';
import query_scGetComments from '../../../../graphql/query_scGetComments'
import mutate_scRetryReplyComments from '../../../../graphql/mutate_scRetryReplyComments'
import { useMutation, useQuery } from '@apollo/client';
import _, { omit } from 'lodash';
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import mutate_scLoadRatingCommentById from '../../../../graphql/mutate_scLoadRatingCommentById'
import { Alert, Button, DropdownWrapper, RadioButtonGroup, Tab } from '@/ui/common';
import Card from '@/ui/common/Card';
import TableCard from '@/ui/common/TableCard';
import { RatingActionCell, RatingBuyerCell, RatingCardHeader, RatingProductCell, RatingReplyCell } from './RowTableRating';

const TableRating = ({ stores, whereConditions, searchVaribales }) => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const { addToast } = useToasts()
    const params = queryString.parse(location.search.slice(1, 100000));
    const [ids, setIds] = useState([])
    const [feedbackDialog, setFeedbackDialog] = useState({
        isOpen: false,
        replyComment: []
    })
    const [dataResult, setDataResult] = useState(null)

    const { loading, data: comments, error, refetch } = useQuery(query_scGetComments, {
        fetchPolicy: "cache-and-network",
        variables: {
            ...whereConditions
        }
    });
    console.log('comments', comments)

    const [replyCommentMutate, { loading: loadingRetry }] = useMutation(mutate_scRetryReplyComments,
        { awaitRefetchQueries: true, refetchQueries: ['scGetComments', 'scGetBadReview'] }
    );
    const [updateRating, { loading: loadingUpdate }] = useMutation(mutate_scLoadRatingCommentById,
        { awaitRefetchQueries: true, refetchQueries: ['scGetComments'] }
    );

    let totalRecord = comments?.scCommentAggregate?.count || 0;
    let totalPage = Math.ceil(totalRecord / whereConditions?.per_page);

    const queryVaribalesCount = useMemo(() => {
        return {
            ...(searchVaribales?.q ? { q: searchVaribales?.q, search_type: searchVaribales.search_type } : {}),
            ...(searchVaribales?.list_channel ? { list_channel: searchVaribales?.list_channel } : {}),
            ...(searchVaribales?.list_store ? { list_store: searchVaribales?.list_store } : {}),
            ...(searchVaribales?.range_time ? { range_time: searchVaribales?.range_time } : {}),
            ...(searchVaribales?.search_user ? { search_user: searchVaribales?.search_user } : {}),
            ...(searchVaribales?.status ? { status: searchVaribales?.status } : {}),
        }
    }, [searchVaribales])

    const handleReplyComments = () => {
        setFeedbackDialog({ isOpen: true, replyComment: ids?.filter(cm => !!cm?.can_reply)?.map(comment => comment?.id) })
    }

    const handleUpdateComments = async (ids) => {
        const { data } = await updateRating({
            variables: {
                list_comment_id: ids
            }
        })
        if (!!data?.scLoadRatingCommentById?.success) {
            addToast(formatMessage({ defaultMessage: "Tải lại đánh giá thành công." }), { appearance: 'success' })
            return
        }
        addToast(formatMessage({ defaultMessage: "Tải lại đánh giá không thành công." }), { appearance: 'error' })
    }

    const handleRetryReply = async (idRetry, single = false) => {

        const { data } = await replyCommentMutate({
            variables: {
                list_id_retry: idRetry
            }
        })
        if (!!data?.scRetryReplyComments?.success && !data?.scRetryReplyComments?.total_fail && single) {
            addToast(formatMessage({ defaultMessage: "Phản hồi đánh giá thành công." }), { appearance: 'success' })
            history.push(`/customer-service/manage-rating?${queryString.stringify({ ...params, page: 1, status: 'reply' })}`.replaceAll('%2C', ','))
            return
        }
        if (!!data?.scRetryReplyComments?.success && !single) {
            setDataResult({ ...data?.scRetryReplyComments, retry: true })
            return
        }
        addToast(formatMessage({ defaultMessage: "Phản hồi đánh giá không thành công." }), { appearance: 'error' })
    }

    const viewAction = useMemo(() => {
        if (!!params?.status && params?.status !== 'reply') {
            return (
                <div className='tw-flex tw-items-center'>
                    <DropdownWrapper
                        variant='secondary'
                        toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                        toggleProps={{
                            disabled: !ids.length,
                        }}
                        options={[
                            {
                                label: formatMessage({ defaultMessage: "Tải lại" }),
                                onClick: () => handleUpdateComments(ids.map((_ord) => _ord.id)),
                            },
                            {
                                authKeys: ['customer_service_rating_update'],
                                label: params?.status == 'reply_error' ? formatMessage({ defaultMessage: 'Thử lại' }) : formatMessage({ defaultMessage: 'Trả lời' }),
                                onClick: () => {
                                    if (params?.status == 'reply_error') {
                                        handleRetryReply(ids?.map(cm => cm?.id), false);
                                    } else {
                                        handleReplyComments();
                                    }
                                },
                            }
                        ]}
                    />
                    <div className="ml-4">{formatMessage({ defaultMessage: 'Đã chọn:' })} <span className={ids?.length ? 'tw-text-primary' : ''}>{ids?.length}{' '}{formatMessage({ defaultMessage: 'đánh giá' })}</span></div>

                </div>
            )
        } else {
            return (
                <div className='d-flex align-items-center'>
                    <Button onClick={async () => handleUpdateComments(ids.map((_ord) => _ord.id))}
                        disabled={!ids?.length}
                        variant='secondary'
                    >
                        {formatMessage({ defaultMessage: 'Tải lại' })}
                    </Button>
                    <span className="ml-4" style={{ fontSize: 14 }}>{formatMessage({ defaultMessage: 'Đã chọn:' })} <span className={ids?.length ? 'tw-text-primary' : ''}>{ids?.length}{' '}{formatMessage({ defaultMessage: 'đánh giá' })}</span></span>
                </div>
            )
        }
    }, [ids, params?.status, formatMessage, handleUpdateComments, handleRetryReply, handleReplyComments])
    return (
        <>
            <LoadingDialog show={loadingRetry || loadingUpdate} />
            {feedbackDialog.isOpen &&
                <FeedBackDialog feedbackDialog={feedbackDialog} setDataResult={setDataResult} setFeedbackDialog={setFeedbackDialog} />}
            {dataResult && <ResultFeedBackDialog
                onHide={() => {
                    setDataResult(null)
                    history.push(`/customer-service/manage-rating?${queryString.stringify({ ...params, page: 1, status: 'reply' })}`.replaceAll('%2C', ','))
                }}
                dataResult={dataResult}
            />}

            <Card style={{ position: 'sticky', top: 60, zIndex: 1 }}>
                <Alert
                    type="info"
                    message={formatMessage({ defaultMessage: 'Hiện tại hệ thống đang chỉ hỗ trợ tải và trả lời đánh giá từ kênh Shopee, Lazada.' })}
                />

                <div>
                    <div className="tw-flex tw-w-full tw-mt-2">
                        <div style={{ flex: 1 }}>
                            <Tab
                                className="tw-w-full"
                                tabs={SUBTAB.map((_tab, index) => {
                                    const { title, status } = _tab;
                                    const isActive = status == (params?.status || "");
                                    return {
                                        value: `${status || ''}`,
                                        isActive: () => isActive,
                                        onClick: () => {
                                            setIds([])
                                            const queryParams = _.omit({ ...params, page: 1, status: status }, ["star"])
                                            history.push(`${location.pathname}?${queryString.stringify({ ...queryParams })}`);
                                        },
                                        label: (
                                            <span className="tw-inline-flex tw-items-center tw-gap-2">
                                                {status == 'reply_error' && (
                                                    <img
                                                        src={toAbsoluteUrl("/media/warningsvg.svg")}
                                                        alt=""
                                                        style={{ width: 14, height: 14 }}
                                                    />
                                                )}
                                                <span>{formatMessage(title)}</span>
                                                <span>
                                                    <CountRating whereCondition={{ ...omit({ ...queryVaribalesCount }, ['status']), ...(status ? { status: status } : {}), }} />
                                                </span>
                                            </span>
                                        ),
                                    }
                                })}
                            />
                        </div>
                    </div>

                    <div className="tw-flex tw-flex-wrap tw-py-4">
                        <RadioButtonGroup
                            name="rating-star-filter"
                            value={params?.star || ''}
                            onChange={(value) => {
                                setIds([])
                                const nextParams = value ? { ...params, page: 1, star: value } : omit({ ...params, page: 1 }, ['star'])
                                history.push(`${location.pathname}?${queryString.stringify(nextParams)}`)
                            }}
                            options={CHILDREN_TAB.map((sub_status) => ({
                                value: `${sub_status?.star || ''}`,
                                label: formatMessage(sub_status?.title),
                                secondaryLabel: (
                                    <span className="tw-ml-1">
                                        <CountRating whereCondition={{ ...queryVaribalesCount, ...(sub_status?.star ? { rating_star: sub_status?.star } : {}) }} />
                                    </span>
                                ),
                            }))}
                            gap="8px"
                        />
                    </div>
                    {viewAction}
                </div>
            </Card>


            <div style={{ minHeight: 300 }}>
                <TableCard
                    columns={[
                        {
                            title: formatMessage({ defaultMessage: 'Thông tin sản phẩm' }),
                            key: 'product',
                            width: '30%',
                            render: (_val, record) => <RatingProductCell comment={record} />,
                        },
                        {
                            title: formatMessage({ defaultMessage: 'Đánh giá người mua' }),
                            key: 'buyer_rating',
                            width: '30%',
                            render: (_val, record) => <RatingBuyerCell comment={record} />,
                        },
                        {
                            title: formatMessage({ defaultMessage: 'Phản hồi đánh giá' }),
                            key: 'reply',
                            width: '30%',
                            render: (_val, record) => <RatingReplyCell comment={record} />,
                        },
                        {
                            title: formatMessage({ defaultMessage: 'Thao tác' }),
                            key: 'actions',
                            width: '10%',
                            align: 'center',
                            render: (_val, record) => (
                                <div className='tw-flex tw-items-center tw-justify-center'>
                                    <RatingActionCell
                                        comment={record}
                                        handleRetryReply={handleRetryReply}
                                        setFeedbackDialog={setFeedbackDialog}
                                    />
                                </div>
                            ),
                        },
                    ]}
                    data={comments?.scGetComments || []}
                    rowKey="id"
                    tableLayout="fixed"
                    stickyHeaderTop={288}
                    cardTitle={(record) => <RatingCardHeader comment={record} stores={stores} />}
                    rowSelection={{
                        selectedRowKeys: ids.map(item => item.id),
                        onChange: (keys) => setIds((comments?.scGetComments || []).filter(item => keys.includes(item.id))),
                        getCheckboxProps: () => ({ disabled: loading }),
                    }}
                    loading={loading}
                    error={error}
                    style={{ minHeight: 300 }}
                    errorContent={
                        <div className="w-100 text-center mt-8" style={{ position: 'absolute' }} >
                            <div className="d-flex flex-column justify-content-center align-items-center">
                                <i className='far fa-times-circle text-danger' style={{ fontSize: 48, marginBottom: 8 }}></i>
                                <p className="mb-6">{formatMessage({ defaultMessage: 'Xảy ra lỗi trong quá trình tải dữ liệu' })}</p>
                                <button className="btn btn-primary btn-elevate" style={{ width: 100 }}
                                    onClick={e => {
                                        e.preventDefault();
                                        refetch();
                                    }}>
                                    {formatMessage({ defaultMessage: 'Tải lại' })}
                                </button>
                            </div>
                        </div>
                    }
                    emptyText={
                        <div className="tw-flex tw-flex-col tw-items-center tw-justify-center tw-py-10">
                            <span className="tw-text-gray-400">
                                {formatMessage({ defaultMessage: 'Không có đánh giá' })}
                            </span>
                        </div>
                    }
                    pagination={
                        !error && !loading
                            ? {
                                page: whereConditions?.page,
                                totalPage,
                                loading,
                                limit: whereConditions?.per_page,
                                totalRecord,
                                count: (comments?.scGetComments || []).length,
                                basePath: '/customer-service/manage-rating',
                            }
                            : undefined
                    }
                />
            </div>
        </>
    )
}

export default TableRating