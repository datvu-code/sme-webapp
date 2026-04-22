import Table from 'rc-table';
import React, { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useParams } from 'react-router-dom';
import 'react-loading-skeleton/dist/skeleton.css';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import PaginationModal from '../../../../../components/PaginationModal';
import { EditIcon } from '../components/TableUnifiedCustomerInfo';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import { useLazyQuery, useMutation } from '@apollo/client';
import { useSelector } from 'react-redux';
import query_userGetSubUsers from '../../../../../graphql/query_userGetSubUsers';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import TagDialog from '../dialogs/TagDialog';
import { useToasts } from 'react-toast-notifications';
import mutate_crmSaveCustomerTags from '../../../../../graphql/mutate_crmSaveCustomerTags';
import { GenderOptions, MaritalStatusOptions } from '../customer-info-helper';
import ModalEditCustomer from '../dialogs/ModalEditCustomer';
import ConfirmDialog from '../dialogs/ConfirmDialog';
import mutate_crmUnMergeCustomerToUnified from '../../../../../graphql/mutate_crmUnMergeCustomerToUnified';
import ModalDetailCustomer from '../dialogs/ModalDetailCustomer';

const TableCustomer = ({ customers, total, loadingCustomers, page, limit, setPage, setLimit, optionsStore, optionsChannelCode, optionsTags, handleMerge = null, refetchQuery = [], suggested = false }) => {
    const { formatMessage } = useIntl();
    const [expandsStore, setExpandsStore] = useState([]);
    const ids = handleMerge?.ids || [];
    const setIds = handleMerge?.setIds || (() => { });

    const isSelectAll = ids.length > 0 && ids.filter(_id => {
        return customers?.some(item => item?.id === _id?.id);
    })?.length == customers?.length;

    // get list sub-user
    const [optionSubUsers, setOptioinSubUsers] = useState([])
    const [getSubUsers] = useLazyQuery(query_userGetSubUsers)
    const user = useSelector(state => state.auth.user)

    /** hàm này lấy ds các tk thuộc sme hiện tại */
    const onGetSubUser = async () => {
        if (!!optionSubUsers.length) return;
        const pageSize = 10000;
        const page = 1;
        const { data: dataSubUser } = await getSubUsers({
            variables: {
                page, pageSize
            }
        })
        const _ = dataSubUser?.userGetSubUsers?.items || []
        setOptioinSubUsers([{ value: user?.id + "", label: user?.email }, ..._.map(su => ({ value: su?.id + "", label: su?.username }))])
    }

    useEffect(() => {
        onGetSubUser()
    }, [])

    const columns = useMemo(() => {
        return [
            {
                title: <div className='d-flex align-items-center'>
                    {!!handleMerge && <div className="mr-2">
                        <Checkbox
                            size="checkbox-md"
                            inputProps={{
                                'aria-label': 'checkbox',
                            }}
                            isSelected={isSelectAll}
                            onChange={e => {
                                if (isSelectAll) {
                                    setIds(ids.filter(x => {
                                        return !customers?.some(customer => customer.id === x.id);
                                    }))
                                } else {
                                    const tempArray = [...ids];
                                    (customers || []).forEach(customer => {
                                        if (customer && !ids.some(item => item.id === customer.id)) {
                                            tempArray.push(customer);
                                        }
                                    })
                                    setIds(tempArray)
                                }
                            }}
                        />
                    </div>}
                    <span>{formatMessage({ defaultMessage: 'Mã tham chiếu' })}</span>
                </div>,
                dataIndex: 'ref_customer_id',
                key: 'ref_customer_id',
                width: 180,
                fixed: 'left',
                align: 'left',
                render: (item, record) => {
                    return <div className='d-flex align-items-center'>
                        {!!handleMerge && <div className='mr-2'>
                            <Checkbox
                                size="checkbox-md"
                                inputProps={{
                                    'aria-label': 'checkbox',
                                }}
                                isSelected={ids.some(_id => _id?.id == record?.id)}
                                onChange={e => {
                                    if (ids.some((_id) => _id.id == record.id)) {
                                        setIds(prev => prev.filter((_id) => _id.id != record.id));
                                    } else {
                                        setIds(prev => prev.concat([record]));
                                    }
                                }}
                            />
                        </div>}
                        <span>{item || "--"}</span>
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Tên khách hàng' }),
                dataIndex: 'name',
                key: 'name',
                align: 'left',
                width: 200,
            },
            {
                title: formatMessage({ defaultMessage: 'Kênh bán & Gian hàng' }),
                dataIndex: 'crmStore',
                key: 'crmStore',
                align: 'left',
                width: 300,
                render: (item, record) => {
                    const isExpand = expandsStore?.some(_id => _id?.id == record?.id);
                    if (item?.length > 0) {
                        if (item?.length == 1 && !item[0]?.store_id) {
                            const currentChannel = optionsChannelCode?.find(op => op?.value == item[0]?.connector_channel_code);
                            return <div className='d-flex align-items-center mr-4'>
                                <img
                                    style={{ width: 15, height: 15 }}
                                    src={currentChannel?.logo}
                                    className="mr-2"
                                />
                                <span>{currentChannel?.label}</span>
                            </div>
                        }
                        const stores = item?.filter(store => optionsStore?.some(st => st?.value == store?.store_id))
                        return <div className='d-flex align-items-center flex-wrap' style={{ gap: 10 }}>
                            {stores?.slice(0, isExpand ? stores?.length : 2)?.map((store, index) => {
                                const currentStore = optionsStore?.find(st => st?.value == store?.store_id);
                                if (!currentStore) return <span className='mr-4'>
                                    {formatMessage({ defaultMessage: 'Gian đã ngắt kết nối' })}
                                </span>
                                return (
                                    <div className='d-flex align-items-center mr-4'>
                                        <img
                                            style={{ width: 15, height: 15 }}
                                            src={currentStore?.logo}
                                            className="mr-2"
                                        />
                                        <span>{currentStore?.label}</span>
                                    </div>
                                )
                            })}
                            {stores?.length > 2 && (
                                <span
                                    role="button"
                                    className='text-primary ml-2'
                                    onClick={() => {
                                        if (isExpand) {
                                            setExpandsStore(prev => prev.filter((_id) => _id.id != record.id));
                                        } else {
                                            setExpandsStore(prev => prev.concat([record]));
                                        }
                                    }}
                                >
                                    {isExpand ? formatMessage({ defaultMessage: 'Thu gọn' }) : formatMessage({ defaultMessage: 'Xem thêm' })}
                                </span>
                            )}
                        </div>
                    }
                    return <span>{'--'}</span>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Tên tài khoản' }),
                dataIndex: 'seller_username',
                key: 'seller_username',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div>{item || '--'}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Số điện thoại' }),
                dataIndex: 'phone',
                key: 'phone',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    let match = false;
                    if (!!record?.evidences?.find(evidence => evidence?.field == 'phone_norm')?.value && !!suggested) {
                        match = true;
                    }
                    return <div className='d-flex align-items-center'><div className='mr-2'>{item || '--'} </div>{match && <MatchTag />}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Email' }),
                dataIndex: 'email',
                key: 'email',
                align: 'left',
                width: 220,
                render: (item, record) => {
                    let match = false;
                    if (!!record?.evidences?.find(evidence => evidence?.field == 'email_norm')?.value && suggested) {
                        match = true;
                    }
                    return <div className='d-flex align-items-center'><div className='mr-2'>{item || '--'} </div>{match && <MatchTag />}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'CCCD/CMND' }),
                dataIndex: 'personal_id_code',
                key: 'personal_id_code',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    let match = false;
                    if (!!record?.evidences?.find(evidence => evidence?.field == 'personal_id_code')?.value && suggested) {
                        match = true;
                    }
                    return <div className='d-flex align-items-center'><div className='mr-2'>{item || '--'} </div>{match && <MatchTag />}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Facebook ID' }),
                dataIndex: 'global_fb_id',
                key: 'global_fb_id',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div>{item || '--'}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Mã số thuế' }),
                dataIndex: 'tax_code',
                key: 'tax_code',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    let match = false;
                    if (!!record?.evidences?.find(evidence => evidence?.field == 'tax_code')?.value && suggested) {
                        match = true;
                    }
                    return <div className='d-flex align-items-center'><div className='mr-2'>{item || '--'} </div>{match && <MatchTag />}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Ngày sinh' }),
                dataIndex: 'birthday',
                key: 'birthday',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div>{item || '--'}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Giới tính' }),
                dataIndex: 'sex',
                key: 'sex',
                align: 'left',
                width: 100,
                render: (item, record) => {
                    return <div>{GenderOptions.find(sex => sex.value == item)?.label || '--'}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Tình trạng hôn nhân' }),
                dataIndex: 'marital_status',
                key: 'marital_status',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div>{MaritalStatusOptions.find(maritalStatus => maritalStatus.value == item)?.label || '--'}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Địa chỉ' }),
                dataIndex: 'address',
                key: 'address',
                align: 'left',
                width: 300,
                render: (item, record) => {
                    return <div className='line-clamp-2' style={{ maxWidth: '300px' }}>
                        {item || '--'}
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Nhân viên phụ trách' }),
                dataIndex: 'assigned_staff',
                key: 'assigned_staff',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    const staff = optionSubUsers?.find(su => su?.value == item);
                    return <div>{staff?.label || '--'}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Ghi chú' }),
                dataIndex: 'note',
                key: 'note',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div>{item || '--'}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Tag' }),
                dataIndex: 'crmTag',
                key: 'crmTag',
                align: 'center',
                width: 305,
                render: (item, record) => {
                    return <TagItem tags={item} optionsTags={optionsTags} customerId={record?.id} refetchQuery={refetchQuery} />
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Trạng thái' }),
                dataIndex: 'status',
                key: 'status',
                align: 'left',
                width: 100,
                render: (item, record) => {
                    return <div style={{ color: item == 10 ? 'rgb(0, 128, 0)' : undefined }}>
                        {item == 10 ? formatMessage({ defaultMessage: 'Hoạt động' }) : formatMessage({ defaultMessage: 'Không hoạt động' })}
                    </div>
                }
            },
            // {
            //     title: formatMessage({ defaultMessage: 'Danh sách đen' }),
            //     dataIndex: 'is_blacklist',
            //     key: 'is_blacklist',
            //     align: 'left',
            //     width: 150,
            //     render: (item, record) => {
            //         return <SwitchStatus value={!!item} />
            //     }
            // },
            ...(!!handleMerge?.viewOnly ? [] :
                [{
                    title: formatMessage({ defaultMessage: 'Thao tác' }),
                    dataIndex: 'id',
                    key: 'id',
                    width: 100,
                    fixed: 'right',
                    align: 'center',
                    render: (item, record) => {
                        return <ActionItem item={item} record={record} refetchQuery={refetchQuery} hasUnmerge={customers?.length > 1} />
                    }
                }]),
        ]
    }, [expandsStore, optionsStore, optionsChannelCode, ids, isSelectAll, optionSubUsers, optionsTags, customers, suggested]);

    return <div>
        <div style={{ position: 'relative' }}>
            {loadingCustomers && (
                <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                    <span className="spinner spinner-primary" />
                </div>
            )}
            <Table
                className="upbase-table"
                style={loadingCustomers ? { opacity: 0.4 } : {}}
                columns={columns}
                data={customers}
                emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                    <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                    <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có khách hàng' })}</span>
                </div>}
                tableLayout="auto"
                sticky={{}}
                scroll={{ x: 'max-content', y: 350 }}
            />
        </div>
        {total > 0 && (
            <PaginationModal
                page={page}
                limit={limit}
                onPanigate={(page) => setPage(page)}
                onSizePage={(limit) => {
                    setPage(1);
                    setLimit(limit);
                }}
                totalPage={Math.ceil(total / limit)}
                totalRecord={total || 0}
                count={customers?.length || 0}
                emptyTitle={formatMessage({ defaultMessage: 'Chưa có khách hàng' })}
            />
        )}
    </div>
}

const UnmergeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class={"bi bi-input-cursor-text"} viewBox="0 0 16 16">
    <path fill-rule="evenodd" d="M5 2a.5.5 0 0 1 .5-.5c.862 0 1.573.287 2.06.566.174.099.321.198.44.286.119-.088.266-.187.44-.286A4.17 4.17 0 0 1 10.5 1.5a.5.5 0 0 1 0 1c-.638 0-1.177.213-1.564.434a3.5 3.5 0 0 0-.436.294V7.5H9a.5.5 0 0 1 0 1h-.5v4.272c.1.08.248.187.436.294.387.221.926.434 1.564.434a.5.5 0 0 1 0 1 4.17 4.17 0 0 1-2.06-.566A5 5 0 0 1 8 13.65a5 5 0 0 1-.44.285 4.17 4.17 0 0 1-2.06.566.5.5 0 0 1 0-1c.638 0 1.177-.213 1.564-.434.188-.107.335-.214.436-.294V8.5H7a.5.5 0 0 1 0-1h.5V3.228a3.5 3.5 0 0 0-.436-.294A3.17 3.17 0 0 0 5.5 2.5.5.5 0 0 1 5 2" />
    <path d="M10 5h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4v1h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4zM6 5V4H2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4v-1H2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
</svg>

const SwitchStatus = ({ value }) => {
    return <span className="switch d-flex" style={{ transform: 'scale(0.7)' }}>
        <label>
            <input
                type={'checkbox'}
                style={{ background: '#F7F7FA', border: 'none' }}
                disabled
                checked={!!value}
            />
            <span></span>
        </label>
    </span>
}

const TagItem = ({ tags, optionsTags, customerId, viewOnly = false, refetchQuery = [] }) => {
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [isExpand, setIsExpand] = useState(false);
    const [currentIdCustomer, setCurrentIdCustomer] = useState(null);

    const [crmSaveCustomerTags, { loading: loadingCrmSaveCustomerTags }] = useMutation(mutate_crmSaveCustomerTags, {
        awaitRefetchQueries: true,
        refetchQueries: refetchQuery
    });

    const onDeteleTag = async (id, idCustomer, crmTags) => {
        try {
            const { data } = await crmSaveCustomerTags({
                variables: {
                    action_type: 0,
                    list_customer_id: [Number(idCustomer)],
                    tags: crmTags?.filter(tag => tag?.id != id)?.map(tag => ({
                        id: tag?.id,
                        title: tag?.title
                    })),
                }
            });

            if (!!data?.crmSaveCustomerTags?.success) {
                addToast(formatMessage({ defaultMessage: 'Xóa tag khách hàng thành công' }), { appearance: "success" });
            } else {
                addToast(data?.crmSaveCustomerTags?.message || formatMessage({ defaultMessage: 'Xóa tag khách hàng thất bại' }), { appearance: "error" });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: "error" });
        }
    };

    return <>
        {tags?.length > 0 ?
            <div className='d-flex align-items-center justify-content-center flex-wrap' style={{ gap: 10 }}>
                {tags?.slice(0, isExpand ? tags?.length : 2)?.map((tag, index) => (
                    <div className='upbase-tag' key={`upbase-tag-customer-${index}`}>
                        <span className='mr-2' title={tag?.title}>
                            {tag?.title?.length > 12 ? `${tag?.title?.slice(0, 12)}...` : tag?.title}
                        </span>
                        {loadingCrmSaveCustomerTags ?
                            <div className="circle-progress ml-1 h-10px">
                                <div className="rotate-ifinite w-10px h-10px" style={{ borderLeftColor: "#fff", borderRightColor: "#fff", borderBottomColor: "#fff", borderWidth: "1px" }} />
                            </div>
                            :
                            (!viewOnly && <span role='button' onClick={() => {
                                onDeteleTag(tag?.id, customerId, tags);
                            }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x" viewBox="0 0 16 16">
                                    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                                </svg>
                            </span>)}
                    </div>
                ))}
                <div className='d-flex justify-content-center align-items-center'>
                    <OverlayTrigger
                        overlay={
                            <Tooltip>
                                {formatMessage({ defaultMessage: 'Thêm tag' })}
                            </Tooltip>
                        }
                    >
                        <span
                            role='button'
                            onClick={() => {
                                setCurrentIdCustomer(customerId);
                            }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" color='#ff5629' width="16" height="16" fill="currentColor" class="bi bi-plus-square-fill" viewBox="0 0 16 16">
                                <path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm6.5 4.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3a.5.5 0 0 1 1 0" />
                            </svg>
                        </span>
                    </OverlayTrigger>
                    {tags?.length > 2 && (
                        <span
                            role="button"
                            className='text-primary ml-2'
                            onClick={() => {
                                setIsExpand(prev => !prev);
                            }}
                        >
                            {isExpand ? formatMessage({ defaultMessage: 'Thu gọn' }) : formatMessage({ defaultMessage: 'Xem thêm' })}
                        </span>
                    )}
                </div>
            </div>
            :
            <div className='d-flex justify-content-center'>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({ defaultMessage: 'Thêm tag' })}
                        </Tooltip>
                    }
                >
                    <span
                        role='button'
                        onClick={() => {
                            setCurrentIdCustomer(customerId);
                        }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" color='#ff5629' width="16" height="16" fill="currentColor" class="bi bi-plus-square-fill" viewBox="0 0 16 16">
                            <path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm6.5 4.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3a.5.5 0 0 1 1 0" />
                        </svg>
                    </span>
                </OverlayTrigger>
            </div>
        }
        {!!currentIdCustomer && <TagDialog
            show={!!currentIdCustomer}
            onHide={() => {
                setCurrentIdCustomer(null);
            }}
            dataTags={tags}
            list_customer_id={[Number(currentIdCustomer)]}
            optionsTags={optionsTags}
            refetchQueries={refetchQuery}
        />}
    </>
}

const MatchTag = () => {
    const { formatMessage } = useIntl();
    return <span style={{
        borderRadius: 30,
        border: "1px solid #62a5cd",
        padding: "5px 10px",
        marginRight: 5,
        background: "#b3d5ea",
        color: "#406297",
    }}>
        {formatMessage({ defaultMessage: 'Khớp' })}
    </span>
}

const ActionItem = ({ item, record, refetchQuery, hasUnmerge = false }) => {
    const [editCustomer, setEditCustomer] = useState(null);
    const [crmCustomer, setCrmCustomer] = useState(null)
    const [show, setShow] = useState(false);
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const params = useParams();
    const unifiedId = Number(params?.id);
    const user = useSelector(state => state.auth.user);
    const [crmUnMergeCustomerToUnified, { loading: loadingCrmUnMergeCustomerToUnified }] = useMutation(mutate_crmUnMergeCustomerToUnified, { awaitRefetchQueries: true, refetchQueries: refetchQuery });

    const handleClose = () => {
        setCrmCustomer(null)
    }
    return <>
        <div className='d-flex justify-content-center align-items-center'>
            {hasUnmerge && <AuthorizationWrapper keys={['customer_service_merge']}>
                <OverlayTrigger overlay={<Tooltip>{formatMessage({ defaultMessage: 'Gỡ nguồn' })}</Tooltip>}>
                    <div className='cursor-pointer mr-2' onClick={() => {
                        setShow(true)
                    }}>
                        <UnmergeIcon />
                    </div>
                </OverlayTrigger>
            </AuthorizationWrapper>}
            <AuthorizationWrapper keys={['customer_service_customer_info_update']}>
                <span
                    role='button'
                    onClick={() => {
                        setEditCustomer(record)
                    }}
                >
                    <EditIcon />
                </span>
            </AuthorizationWrapper>
            <span role='button'
                className='ml-2'
                onClick={() => {
                    setCrmCustomer({ crm_customer_id: record?.id })
                }}
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="mr-3 text-info bi bi-eye" viewBox="0 0 16 16">
                    <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z" />
                    <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0" />
                </svg>
            </span>
        </div>
        {!!editCustomer && <ModalEditCustomer
            show={editCustomer}
            refetchQueries={refetchQuery}
            handleClose={() => {
                setEditCustomer(null);
            }}
        />}
        {!!crmCustomer && <ModalDetailCustomer show={crmCustomer} handleClose={handleClose} editable={false} showEvidence={false} />}
        {show && <ConfirmDialog
            show={show}
            onHide={() => setShow(null)}
            onConfirm={() => {
                crmUnMergeCustomerToUnified({
                    variables: {
                        unified_id: unifiedId,
                        list_customer_id: [Number(record?.id)],
                        merge_by: user?.id
                    }
                }).then(({ data }) => {
                    if (data?.crmUnMergeCustomerToUnified?.success) {
                        addToast(formatMessage({ defaultMessage: 'Gỡ nguồn thành công' }), { appearance: 'success' });
                    } else {
                        addToast(data?.crmUnMergeCustomerToUnified?.message || formatMessage({ defaultMessage: 'Gỡ nguồn thất bại' }), { appearance: 'error' });
                    }
                }).catch(error => {
                    addToast(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' });
                })
                setShow(null)
            }}
            title={"Khi thực hiện sẽ gỡ nguồn này ra khỏi khách hàng. Bạn có chắc chắn muốn thực hiện không?"}
        />}
    </>
}
export default TableCustomer