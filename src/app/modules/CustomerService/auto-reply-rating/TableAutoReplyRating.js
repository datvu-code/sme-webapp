import React, { useMemo, useState } from 'react'
import { useIntl } from 'react-intl'
import { useHistory, useLocation } from "react-router-dom"
import queryString from "querystring"
import { useMutation, useQuery } from '@apollo/client'
import { useSelector } from 'react-redux'
import dayjs from "dayjs"
import { toAbsoluteUrl } from '../../../../_metronic/_helpers'
import mutate_scDeleteTemplateReply from '../../../../graphql/mutate_scDeleteTemplateReply'
import mutate_scUpdateMapTemplateInStore from '../../../../graphql/mutate_scUpdateMapTemplateInStore'
import query_scGetAutoReplyTemplate from '../../../../graphql/query_scGetAutoReplyTemplate'
import query_scGetSetupAutomaticReplies from '../../../../graphql/query_scGetSetupAutomaticReplies'
import { useToasts } from 'react-toast-notifications'
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog'
import { ConfirmDialog } from './dialogs/ConfirmDialog'
import ListExReplyDialog from './dialogs/ListExReplyDialog'
import TemplateRatingDialog from './dialogs/TemplateRatingDialog'
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper'
import { create_reply_template, create_reply_template_auto_reply_edit_template, create_reply_template_active_auto_reply_action, auto_reply_rating_action, get_on_boarding_key } from '../../../../utils/onboardingKey'
import Card from '../../../../ui/common/Card'
import Button from '../../../../ui/common/Button'
import { TableBasic } from '../../../../ui/common/TableBasic'
import { RadioButtonGroup } from '../../../../ui/common'
import DropdownWrapper from '../../../../ui/common/Dropdown'
import { CHANNEL_FACEBOOK, HEADER_STICKY_TOP } from '../../../../constants'

const TableAutoReplyRating = ({ dataStores }) => {
    const location = useLocation()
    const history = useHistory()
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const user = useSelector((state) => state.auth.user)
    const params = queryString.parse(location.search.slice(1, 100000))

    const [templateRatingDialog, setTemplateRatingDialog] = useState({ isOpen: false, id: null, item: null })
    const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, action: null, template: null })
    const [chooseTemplateDialog, setChooseTemplateDialog] = useState({ isOpen: false, template: null })

    const channel = useMemo(() => (params?.channel ? { connector_channel_code: params?.channel } : {}), [params?.channel])

    const channelOptions = useMemo(() => {
        const channels = dataStores?.op_connector_channels || []
        const filtered = channels.filter(
            (cn) =>
                cn?.code !== "tiktok" &&
                cn?.code !== "haravan" &&
                cn?.code !== "upbase" &&
                cn?.code !== "tiki" &&
                cn?.code !== CHANNEL_FACEBOOK
        )
        return [
            { value: "", label: formatMessage({ defaultMessage: "Tất cả" }) },
            ...filtered.map((ch) => ({
                value: ch?.code,
                label: ch?.name,
                icon: ch?.logo_asset_url || undefined,
            })),
        ]
    }, [dataStores?.op_connector_channels, formatMessage])

    const page = useMemo(() => {
        try {
            const _page = Number(params.page)
            return Number.isNaN(_page) ? 1 : Math.max(1, _page)
        } catch {
            return 1
        }
    }, [params.page])

    const per_page = useMemo(() => {
        try {
            const _value = Number(params.limit)
            return Number.isNaN(_value) ? 25 : Math.max(25, _value)
        } catch {
            return 25
        }
    }, [params.limit])

    const { loading: loadingGetAuto, data: dataGetAuto, error: errorGetAuto, refetch: refetchGetAuto } = useQuery(query_scGetAutoReplyTemplate, {
        fetchPolicy: "cache-and-network",
        variables: { page, per_page },
        skip: params?.tab !== 'exampleReply',
    })

    const { loading, data, error, refetch } = useQuery(query_scGetSetupAutomaticReplies, {
        fetchPolicy: "cache-and-network",
        variables: { ...channel, page, per_page },
        skip: params?.tab == 'exampleReply',
    })

    const [dataAutoReplyTemplate, id_auto_lastest] = useMemo(() => {
        const listData = dataGetAuto?.scGetAutoReplyTemplate?.auto_reply_teamplate?.map(item => ({
            id: item?.id,
            name: item?.name,
            stars: item?.autoRatingFilters?.flatMap(rt => (!!rt?.status ? rt?.rating_star : [])) || [],
            created_at: item?.created_at,
            updated_at: item?.updated_at,
            mapStoreReplyTemplates: item?.mapStoreReplyTemplates,
            autoRatingFilters: item?.autoRatingFilters,
        }))
        let id_lastest = null
        let created_lastest = 0
        listData?.forEach(d => {
            const time = new Date(d?.updated_at || 0).getTime()
            if (time > created_lastest) {
                id_lastest = d?.id
                created_lastest = time
            }
        })
        return [listData, id_lastest]
    }, [dataGetAuto])

    const [dataAutomaticReplies, id_lastest, firstNoAutoReplyTemplateId] = useMemo(() => {
        const listData = data?.scGetSetupAutomaticReplies?.list_sale_channel_store?.flatMap(item => {
            const stores = dataStores?.sc_stores?.find(store => store?.id == item?.id)
            const ch = dataStores?.op_connector_channels?.filter(cn => cn?.code !== 'tiktok')?.find(cn => cn?.code == stores?.connector_channel_code)
            if (ch) {
                return {
                    id: stores?.id,
                    status: item?.mapStoreReplyTemplate?.status,
                    logo: ch?.logo_asset_url,
                    nameStore: item?.name,
                    updatedAt: item?.mapStoreReplyTemplate?.updated_at,
                    autoReplyTemplate: item?.mapStoreReplyTemplate?.autoReplyTemplate,
                    repliedToday: item?.replied_today,
                }
            }
            return []
        }) || []
        let id_lastest = null
        let first_no_autoReplyTemplate = null
        let created_lastest = 0
        listData?.forEach(d => {
            const time = new Date(d?.updatedAt || 0).getTime()
            if (time > created_lastest) {
                id_lastest = d?.id
                created_lastest = time
            }
            if (!d?.autoReplyTemplate && !first_no_autoReplyTemplate) first_no_autoReplyTemplate = d?.id
        })
        return [listData, id_lastest, first_no_autoReplyTemplate]
    }, [data, dataStores])

    const [deleteTemplateReply, { loading: loadingDeleteTemplate }] = useMutation(mutate_scDeleteTemplateReply, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetAutoReplyTemplate'],
    })

    const [updateMapTemplateInStore, { loading: loadingUpdateTemplateInStore }] = useMutation(mutate_scUpdateMapTemplateInStore, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetSetupAutomaticReplies'],
    })

    const handleDeleteTemplate = async (id) => {
        if (!id) return
        const { data: res } = await deleteTemplateReply({ variables: { reply_template_id: id } })
        if (!!res?.scDeleteTemplateReply?.success) {
            addToast(formatMessage({ defaultMessage: 'Xóa mẫu đánh giá thành công' }), { appearance: 'success' })
            setConfirmDialog({ isOpen: false, template: null })
            return
        }
        setConfirmDialog({ isOpen: false, template: null })
        addToast(formatMessage({ defaultMessage: 'Xóa mẫu đánh giá thất bại' }), { appearance: 'error' })
    }

    const handleUpdateMaptemplateInStore = async (id) => {
        if (chooseTemplateDialog?.template?.autoReplyTemplate?.id == id) {
            setChooseTemplateDialog({ isOpen: false, template: null })
            return
        }
        const { data: res } = await updateMapTemplateInStore({
            variables: {
                reply_template_id: id,
                status: chooseTemplateDialog?.template?.status ? chooseTemplateDialog?.template?.status : 0,
                store_id: chooseTemplateDialog?.template?.id,
            },
        })
        if (!!res?.scUpdateMapTemplateInStore?.success) {
            addToast(formatMessage({ defaultMessage: 'Thêm mẫu đánh giá thành công' }), { appearance: 'success' })
            setChooseTemplateDialog({ isOpen: false, template: null })
            return
        }
        setChooseTemplateDialog({ isOpen: false, template: null })
        addToast(formatMessage({ defaultMessage: 'Thêm mẫu đánh giá không thành công' }), { appearance: 'error' })
    }

    const handleUpdateStatusAutoReply = async (id, status, storeId) => {
        await updateMapTemplateInStore({
            variables: { reply_template_id: id, status, store_id: storeId },
        })
    }

    const totalRecord = params?.tab == 'exampleReply'
        ? dataGetAuto?.scGetAutoReplyTemplate?.total
        : data?.scGetSetupAutomaticReplies?.total
    const totalPage = Math.ceil((totalRecord || 0) / per_page)
    const count = params?.tab == 'exampleReply'
        ? (dataGetAuto?.scGetAutoReplyTemplate?.auto_reply_teamplate?.length || 0)
        : (data?.scGetSetupAutomaticReplies?.list_sale_channel_store?.length || 0)

    const loadingTable = loading || loadingGetAuto
    const errorTable = error || errorGetAuto
    const refetchTable = params?.tab == 'exampleReply' ? refetchGetAuto : refetch

    const columnsExampleReply = useMemo(() => [
        {
            title: formatMessage({ defaultMessage: 'Tên mẫu' }),
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '30%',
            render: (val) => <span>{val}</span>,
        },
        {
            title: formatMessage({ defaultMessage: 'Xử lý đánh giá' }),
            dataIndex: 'stars',
            key: 'stars',
            align: 'left',
            width: '30%',
            render: (stars) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {stars?.sort()?.map((amountStar, i) => (
                        <span key={i}>
                            {Array(amountStar).fill(0).map((_, j) => (
                                <img key={j} className="my-2" src={toAbsoluteUrl("/media/svg/star-fill.svg")} alt="" />
                            ))}
                        </span>
                    ))}
                </div>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian tạo' }),
            dataIndex: 'created_at',
            key: 'created_at',
            align: 'center',
            width: '15%',
            render: (val) => (val ? dayjs(val).format("HH:mm DD/MM/YYYY") : '--'),
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian cập nhật' }),
            dataIndex: 'updated_at',
            key: 'updated_at',
            align: 'center',
            width: '15%',
            render: (val) => (val ? dayjs(val).format("HH:mm DD/MM/YYYY") : '--'),
        },
        {
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            key: 'action',
            align: 'center',
            width: '10%',
            render: (_, record) => {
                const lastest = !id_auto_lastest ? record?.id === dataAutoReplyTemplate?.[0]?.id : id_auto_lastest == record?.id
                return (
                    <AuthorizationWrapper keys={['customer_service_auto_reply_rating']}>
                        <DropdownWrapper
                            variant="default"
                            size="default"
                            drop="down"
                            toggle={formatMessage({ defaultMessage: 'Chọn' })}
                            toggleProps={{ id: lastest ? get_on_boarding_key(location.pathname, 'auto_reply_rating_action') : undefined }}
                            options={[
                                { label: formatMessage({ defaultMessage: 'Chỉnh sửa' }), onClick: () => setTemplateRatingDialog({ isOpen: true, item: record }) },
                                { label: formatMessage({ defaultMessage: 'Xóa' }), onClick: () => setConfirmDialog({ isOpen: true, template: record }) },
                            ]}
                        />
                    </AuthorizationWrapper>
                )
            },
        },
    ], [formatMessage, id_auto_lastest, dataAutoReplyTemplate, location.pathname])

    const columnsAutoRating = useMemo(() => [
        {
            title: formatMessage({ defaultMessage: 'Gian hàng' }),
            dataIndex: 'nameStore',
            key: 'nameStore',
            align: 'left',
            width: '23%',
            render: (_, record) => (
                <div>
                    <img src={record?.logo} style={{ width: 20, height: 20, objectFit: 'contain' }} alt="" />
                    <span className="ml-1">{record?.nameStore}</span>
                </div>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Mẫu trả lời' }),
            dataIndex: 'autoReplyTemplate',
            key: 'autoReplyTemplate',
            align: 'left',
            width: '20%',
            render: (autoReplyTemplate, record) => {
                const firstNoAutoReplyTemplate = firstNoAutoReplyTemplateId == record?.id
                if (!!autoReplyTemplate) {
                    return (
                        <div className="d-flex align-items-center justify-content-between">
                            <span>{autoReplyTemplate?.name}</span>
                            <span>
                                <i
                                    onClick={() => setChooseTemplateDialog({ isOpen: true, template: record })}
                                    className="far fa-edit cursor-pointer"
                                    style={{ cursor: 'pointer', color: 'black', fontSize: '14px' }}
                                />
                            </span>
                        </div>
                    )
                }
                return (
                    <span
                        onClick={() => setChooseTemplateDialog({ isOpen: true, template: record })}
                        className="text-primary"
                        style={{ cursor: 'pointer' }}
                        id={firstNoAutoReplyTemplate ? get_on_boarding_key(location.pathname, create_reply_template_auto_reply_edit_template) : undefined}
                    >
                        Chọn mẫu
                    </span>
                )
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Xử lý đánh giá' }),
            dataIndex: 'autoReplyTemplate',
            key: 'rating',
            align: 'left',
            width: '20%',
            render: (autoReplyTemplate) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {autoReplyTemplate?.autoRatingFilters?.flatMap(it => (!!it?.status ? it?.rating_star : []))?.sort()?.map((amountStar, i) => (
                        <span key={i}>
                            {Array(amountStar).fill(0).map((_, j) => (
                                <img key={j} className="my-2" src={toAbsoluteUrl("/media/svg/star-fill.svg")} alt="" />
                            ))}
                        </span>
                    ))}
                </div>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Đã gửi hôm nay' }),
            dataIndex: 'repliedToday',
            key: 'repliedToday',
            align: 'center',
            width: '13%',
        },
        {
            title: formatMessage({ defaultMessage: 'Trạng thái' }),
            dataIndex: 'status',
            key: 'status',
            align: 'center',
            width: '9%',
            render: (status, record) => {
                const lastest = !id_lastest ? record?.id === dataAutomaticReplies?.[0]?.id : id_lastest == record?.id
                return (
                    <span className="switch" style={{ transform: 'scale(0.8)' }} id={lastest ? get_on_boarding_key(location.pathname, create_reply_template_active_auto_reply_action) : undefined}>
                        <label>
                            <input
                                type="checkbox"
                                disabled={!record?.autoReplyTemplate || (user?.is_subuser && !['customer_service_auto_reply_rating']?.some(key => user?.permissions?.includes(key)))}
                                onChange={async () => {
                                    if (!!status) {
                                        setConfirmDialog({ isOpen: true, action: 'UPDATE_STATUS', template: record })
                                        return
                                    }
                                    await handleUpdateStatusAutoReply(record?.autoReplyTemplate?.id, 1, record?.id)
                                }}
                                style={{ background: '#F7F7FA', border: 'none' }}
                                checked={!!status}
                            />
                            <span />
                        </label>
                    </span>
                )
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian cập nhật' }),
            dataIndex: 'updatedAt',
            key: 'updatedAt',
            align: 'center',
            width: '15%',
            render: (val) => (val ? dayjs(val).format("HH:mm DD/MM/YYYY") : '--'),
        },
    ], [formatMessage, firstNoAutoReplyTemplateId, id_lastest, dataAutomaticReplies, location.pathname, user])

    const tableData = params?.tab == 'exampleReply' ? dataAutoReplyTemplate : dataAutomaticReplies
    const tableColumns = params?.tab == 'exampleReply' ? columnsExampleReply : columnsAutoRating

    return (
        <>
            {confirmDialog?.isOpen && (
                <ConfirmDialog
                    dataStores={dataStores}
                    handleDeleteTemplate={async () => await handleDeleteTemplate(confirmDialog?.template?.id)}
                    handleUpdateStatusAutoReply={async () => {
                        const { autoReplyTemplate, status, id } = confirmDialog?.template ?? {}
                        await handleUpdateStatusAutoReply(autoReplyTemplate?.id, !!status ? 0 : 1, id)
                        setConfirmDialog({ isOpen: false, action: null, template: null })
                    }}
                    confirmDialog={confirmDialog}
                    onHide={() => setConfirmDialog({ isOpen: false, action: null, template: null })}
                />
            )}
            <LoadingDialog show={loadingUpdateTemplateInStore || loadingDeleteTemplate} />
            {chooseTemplateDialog.isOpen && (
                <ListExReplyDialog
                    isEdit={!!chooseTemplateDialog?.template?.autoReplyTemplate}
                    handleUpdateMaptemplateInStore={handleUpdateMaptemplateInStore}
                    show={chooseTemplateDialog.isOpen}
                    onHide={() => setChooseTemplateDialog({ isOpen: false, template: null })}
                />
            )}
            {templateRatingDialog.isOpen && (
                <TemplateRatingDialog
                    namesTemplate={dataAutoReplyTemplate?.map(it => it?.name)}
                    itemUpdate={templateRatingDialog?.item}
                    onHide={() => setTemplateRatingDialog({ isOpen: false, id: null })}
                    show={templateRatingDialog.isOpen}
                />
            )}

            <Card className="tw-mt-4" isCardInline>
                {params?.tab !== "exampleReply" && (
                    <div className="form-group row d-flex align-items-end tw-mb-4">
                        <div className="col-12 tw-flex tw-items-center tw-gap-4">
                            <span>{formatMessage({ defaultMessage: "Sàn" })}:</span>
                            <RadioButtonGroup
                                name="channel"
                                options={channelOptions}
                                value={params?.channel ?? ""}
                                onChange={(code) =>
                                    history.push(
                                        `${location.pathname}?${queryString.stringify({ ...params, page: 1, channel: code })}`
                                    )
                                }
                                gap="12px"
                            />
                        </div>
                    </div>
                )}
                {params?.tab == 'exampleReply' && (
                    <div className="d-flex justify-content-end py-2">
                        <AuthorizationWrapper keys={['customer_service_auto_reply_rating']}>
                            <Button
                                variant="primary"
                                leftIcon={<img src={toAbsoluteUrl("/media/svg/plus-border.svg")} alt="" />}
                                onClick={() => setTemplateRatingDialog({ isOpen: true, id: null })}
                                id={get_on_boarding_key(location.pathname, create_reply_template)}
                            >
                                {formatMessage({ defaultMessage: 'Thêm mới' })}
                            </Button>
                        </AuthorizationWrapper>
                    </div>
                )}
            </Card>
            <TableBasic
                headerStickyTop={HEADER_STICKY_TOP}
                columns={tableColumns}
                data={tableData || []}
                loading={loadingTable}
                error={!!errorTable}
                refetch={refetchTable}
                emptyMessage={formatMessage({ defaultMessage: 'Không tìm thấy dữ liệu' })}
                pagination={{
                    page,
                    totalPage,
                    limit: per_page,
                    totalRecord: totalRecord || 0,
                    count,
                    loading: loadingTable,
                    basePath: '/customer-service/auto-reply-rating',
                }}
            />
        </>
    )
}

export default TableAutoReplyRating
