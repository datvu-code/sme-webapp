import { useLazyQuery, useMutation, useQuery } from '@apollo/client'
import Table from 'rc-table'
import React, { useEffect, useMemo, useState } from 'react'
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'
import mutate_crmGetInfoUnifiedByCustomers from '../../../../../graphql/mutate_crmGetInfoUnifiedByCustomers'
import query_crmGetUnifiedSuggested from '../../../../../graphql/query_crmGetUnifiedSuggested'
import query_userGetSubUsers from '../../../../../graphql/query_userGetSubUsers'
import { formatNumberToCurrency } from '../../../../../utils'
import { CloseIcon } from '../../../Order/order-v2/Icon'
import { EditIcon } from '../components/TableUnifiedCustomerInfo'
import UnifiedTagItem from '../components/UnifiedTagItem'
import TableCustomer from '../CustomerInfoDetail/TableCustomer'
import ModalEditCustomerDraft from './ModalEditCustomerDraft'
import { GenderOptions, MaritalStatusOptions } from '../customer-info-helper'
import mutate_crmSaveCustomerUnified from '../../../../../graphql/mutate_crmSaveCustomerUnified'
import query_crmGetCustomers from '../../../../../graphql/query_crmGetCustomers'

const ModalMergeCustomer = ({ show, handleClose, optionsStore, optionsChannelCode }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const [step, setStep] = useState(1)
    const [ids, setIds] = useState([])
    const [unifiedCustomers, setUnifiedCustomers] = useState(null)
    const [getInfoUnifiedByCustomers, { loading: loadingCrmGetInfoUnifiedByCustomers }] = useMutation(mutate_crmGetInfoUnifiedByCustomers)
    const unifiedId = +show?.unified_id
    const onNext = () => {
        if (loadingCrmGetInfoUnifiedByCustomers) return;
        const list_merge_customer_id = ids?.map(item => item?.id)
        getInfoUnifiedByCustomers({
            variables: {
                list_customer_id: [...list_merge_customer_id, ...show?.crm_customer_ids],
                unified_id: unifiedId
            }
        }).then(({ data }) => {
            const res = data?.crmGetInfoUnifiedByCustomers?.customer_unified || {}
            setUnifiedCustomers({ ...show?.customer, ...res, list_merge_customer_id }) // merge vào để hiện và sửa
            setStep(2);
        }).catch(error => {
            setUnifiedCustomers(null);
            addToast(formatMessage({ defaultMessage: 'Lấy thông tin khách hàng thất bại' }), { appearance: 'error' })
        })
    }
    const onCancel = () => {
        setIds([])
        handleClose()
    }

    const onBack = () => {
        setStep(1)
    }

    return (
        <Modal show={!!show} size="lg" centered className="overwriteModal">
            <Modal.Header className='justify-content-between'>
                <Modal.Title className='d-flex align-items-center'>
                    {formatMessage({ defaultMessage: "Gộp khách hàng" })}
                </Modal.Title>
                <div className='d-flex align-items-center cursor-pointer' onClick={() => { handleClose() }}><CloseIcon /></div>
            </Modal.Header>
            <Modal.Body className='py-4'>
                <SectionCustomer
                    optionsStore={optionsStore}
                    optionsChannelCode={optionsChannelCode}
                    onNext={onNext}
                    onCancel={onCancel}
                    data={show}
                    setIds={setIds}
                    ids={ids}
                    loadingUnified={loadingCrmGetInfoUnifiedByCustomers}
                />
                {step == 2 &&
                    <SectionMergeCustomer
                        onBack={onBack}
                        handleClose={handleClose}
                        unifiedCustomers={unifiedCustomers}
                        loadingUnified={loadingCrmGetInfoUnifiedByCustomers}
                        setUnifiedCustomers={setUnifiedCustomers}
                        unifiedId={unifiedId}
                    />}
            </Modal.Body>
        </Modal>
    )
}

const SectionMergeCustomer = ({ onBack, handleClose, loadingUnified, unifiedCustomers = {}, setUnifiedCustomers, unifiedId }) => {
    const { formatMessage } = useIntl()
    // chấp nhận duplicate chỗ này
    // get list sub-user
    const [optionSubUsers, setOptioinSubUsers] = useState([])
    const [getSubUsers] = useLazyQuery(query_userGetSubUsers)
    const [openEdit, setOpenEdit] = useState(false)
    const user = useSelector(state => state.auth.user)
    const { addToast } = useToasts()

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
        onGetSubUser();
        document.getElementById('merge-customer-footer')?.scrollIntoView({ behavior: 'smooth' })
    }, [])

    const columns = useMemo(() => {
        return [
            {
                title: formatMessage({ defaultMessage: 'Mã khách hàng' }),
                dataIndex: 'customer_code',
                key: 'customer_code',
                width: 200,
                fixed: 'left',
                align: 'left',
                render: (item, record) => {
                    return <span>{item || "--"}</span>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Tên khách hàng' }),
                dataIndex: 'name',
                key: 'name',
                align: 'left',
                width: 200
            },
            // {
            //     title: formatMessage({ defaultMessage: 'Tên tài khoản' }),
            //     dataIndex: 'seller_username',
            //     key: 'seller_username',
            //     align: 'left',
            //     width: 200,
            //     render: (item, record) => {
            //         return <div>{item || '--'}</div>
            //     }
            // },
            {
                title: formatMessage({ defaultMessage: 'Số điện thoại' }),
                dataIndex: 'phone',
                key: 'phone',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div className='line-clamp-single' style={{ maxWidth: '300px' }}>
                        {item || '--'}
                    </div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Email' }),
                dataIndex: 'email',
                key: 'email',
                align: 'left',
                width: 220,
                render: (item, record) => {
                    return <div>{item || '--'}</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'CCCD/CMND' }),
                dataIndex: 'personal_id_code',
                key: 'personal_id_code',
                align: 'left',
                width: 200,
                render: (item, record) => {
                    return <div>{item || '--'}</div>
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
                    return <div>{item || '--'}</div>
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
                width: 300,
                render: (item, record) => {
                    return <UnifiedTagItem
                        tags={item}
                        optionsTags={[]}
                        unifiedId={record?.id}
                        viewOnly={true}
                    />
                }
            },
            {
                title: <div>
                    <span>{formatMessage({ defaultMessage: 'Đơn hàng hiệu quả' })}</span>
                    <OverlayTrigger
                        overlay={
                            <Tooltip>
                                {formatMessage({ defaultMessage: 'Tổng đơn hàng hiệu quả khách hàng đã đặt không bao gồm đơn hoàn và đơn huỷ' })}
                            </Tooltip>
                        }
                    >
                        <span className="ml-2" style={{ position: 'relative', top: '-1px' }}>
                            <svg xmlns="http://www.w3.org/1800/svg" width="14" height="14" fill="currentColor" class="bi bi-info-circle" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                            </svg>
                        </span>
                    </OverlayTrigger>
                </div>,
                dataIndex: 'count_order',
                key: 'count_order',
                align: 'center',
                width: 170,
                render: (item, record) => {
                    return <div>{formatNumberToCurrency(item)}</div>
                }
            },
            {
                title: <div>
                    <span>{formatMessage({ defaultMessage: 'Tổng tiền hiệu quả' })}</span>
                    <OverlayTrigger
                        overlay={
                            <Tooltip>
                                {formatMessage({ defaultMessage: 'Tổng tiền hiệu quả tương ứng với khách hàng không bao gồm tiền hoàn và tiền huỷ' })}
                            </Tooltip>
                        }
                    >
                        <span className="ml-2" style={{ position: 'relative', top: '-1px' }}>
                            <svg xmlns="http://www.w3.org/1800/svg" width="14" height="14" fill="currentColor" class="bi bi-info-circle" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                            </svg>
                        </span>
                    </OverlayTrigger>
                </div>,
                dataIndex: 'total_paid',
                key: 'total_paid',
                align: 'right',
                width: 200,
                render: (item, record) => {
                    return <div>{formatNumberToCurrency(item)}đ</div>
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Trạng thái' }),
                dataIndex: 'status',
                key: 'status',
                align: 'left',
                width: 100,
                render: (item, record) => {
                    return <SwitchStatus value={!!item} />
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Danh sách đen' }),
                dataIndex: 'is_blacklist',
                key: 'is_blacklist',
                align: 'left',
                width: 150,
                render: (item, record) => {
                    return <SwitchStatus value={!!item} />
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Thao tác' }),
                dataIndex: 'id',
                key: 'id',
                width: 100,
                fixed: 'right',
                align: 'center',
                render: (item, record) => {
                    return <div className='d-flex justify-content-center align-items-center'>
                        <span
                            role='button'
                            onClick={() => { onEdit() }}
                        >
                            <EditIcon />
                        </span>
                    </div>
                }
            }
        ]
    }, [optionSubUsers]);


    const onEdit = () => {
        setOpenEdit(true)
    }

    const [crmSaveCustomerUnified, { loading }] = useMutation(mutate_crmSaveCustomerUnified, {
        awaitRefetchQueries: true,
        refetchQueries: [
            'crmFindCustomerUnified', // thông tin chung
            'crmGetRecipientAddressByUnified', // tab địa chỉ
            'crmGetOrdersByUnified', 'crmGetReturnOrdersByUnified', // tab đơn hàng
            'crmGetProductsByUnified', // tab sản phẩm
            'crmGetRatingsByUnified', // tab đánh giá
            'crmGetCustomersByUnified', // tab nguồn khách hàng
        ],//
    });
    const onSave = () => {
        crmSaveCustomerUnified({
            variables: {
                action_by: user?.id,
                address: unifiedCustomers?.address || null,
                assigned_staff: unifiedCustomers?.assigned_staff || null,
                birthday: unifiedCustomers?.birthday || null,
                district_code: unifiedCustomers?.district_code || null,
                email: unifiedCustomers?.email || null,
                global_fb_id: unifiedCustomers?.global_fb_id || null,
                id: unifiedId,
                is_blacklist: unifiedCustomers?.is_blacklist ? 1 : 0,
                is_new: unifiedCustomers?.is_new || 0,
                list_merge_customer_id: unifiedCustomers?.list_merge_customer_id || [],
                marital_status: unifiedCustomers?.marital_status || null,
                name: unifiedCustomers?.name,
                note: unifiedCustomers?.note || null,
                personal_id_code: unifiedCustomers?.personal_id_code || null,
                phone: unifiedCustomers?.phone || null,
                province_code: unifiedCustomers?.province_code || null,
                seller_username: unifiedCustomers?.seller_username || null,
                sex: unifiedCustomers?.sex || null,
                status: unifiedCustomers?.status ? 1 : 0,
                tag: (unifiedCustomers?.crmTag || [])?.map(item => ({ id: item?.value || item?.id, title: item?.label || item?.title })),
                tax_code: unifiedCustomers?.tax_code || null,
                ward_code: unifiedCustomers?.ward_code || null,
            }
        }).then(({ data }) => {
            const res = data?.crmSaveCustomerUnified || {}
            if (res?.success) {
                addToast(formatMessage({ defaultMessage: 'Cập nhật thành công' }), { appearance: 'success' })
                handleClose()
            } else {
                addToast(res?.message || formatMessage({ defaultMessage: 'Cập nhật thất bại' }), { appearance: 'error' })
            }
        }).catch(error => {
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' })
        })
    }
    return <><div className='mt-4'>
        <h6>{formatMessage({ defaultMessage: '2. Cập nhật thông tin khách hàng' })}</h6>
        <div style={{ position: 'relative' }}>
            {loadingUnified && (
                <div style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 99 }}>
                    <span className="spinner spinner-primary" />
                </div>
            )}
            <Table
                className="upbase-table mt-3"
                style={loadingUnified ? { opacity: 0.4 } : {}}
                columns={columns}
                data={[unifiedCustomers] || []}
                emptyText={<div className='d-flex flex-column align-items-center justify-content-center'>
                    <span>{formatMessage({ defaultMessage: 'Chưa có thông tin khách hàng' })}</span>
                </div>}
                tableLayout="auto"
                sticky={{ offsetHeader: 45 }}
                scroll={{ x: 'max-content' }}
            />
        </div>

        <div className='py-4 d-flex justify-content-end' id='merge-customer-footer'>
            <button className='btn btn-light mr-3' onClick={() => {
                onBack()
            }}>
                {formatMessage({ defaultMessage: 'Quay lại' })}
            </button>
            <button className='btn btn-primary' onClick={() => {
                onSave()
            }}>
                {formatMessage({ defaultMessage: 'Gộp & Cập nhật' })}
            </button>
        </div>
    </div>
        {openEdit &&
            <ModalEditCustomerDraft
                show={openEdit}
                handleClose={(data) => {
                    if (!!data)
                        setUnifiedCustomers(data)
                    setOpenEdit(false)
                }}
                detail={unifiedCustomers}
                idCustomer={unifiedId}
            />
        }
    </>
}

const SectionCustomer = ({ optionsStore, optionsChannelCode, onNext, onCancel, data, setIds, ids, loadingUnified }) => {
    const { formatMessage } = useIntl()
    const [search, setSearch] = useState('')
    const [limit, setLimit] = useState(25)
    const [page, setPage] = useState(1)
    const [dataCrmGetUnifiedSuggested, setDataCrmGetUnifiedSuggested] = useState(null)
    const [getSuggestedCustomer, { loading: loadingCustomers1 }] = useLazyQuery(query_crmGetUnifiedSuggested)
    const [getCustomer, { loading: loadingCustomers2 }] = useLazyQuery(query_crmGetCustomers)

    const loadingCustomers = loadingCustomers1 || loadingCustomers2
    const onSearch = async (_search) => {
        if (!_search && !data?.isSuggested) {
            setDataCrmGetUnifiedSuggested({ suggested: [], total: 0 })
            return;
        }
    }

    useEffect(() => {
        const payload = {
            page,
            per_page: +limit,
            search: {
                q: search
            },
            unified_id: +data?.unified_id
        }

        if (!!data?.isSuggested) {
            getSuggestedCustomer({
                variables: payload
            }).then(({ data }) => {
                setDataCrmGetUnifiedSuggested(data?.crmGetUnifiedSuggested)
            }).catch(error => {
                setDataCrmGetUnifiedSuggested({ suggested: [], total: 0 })
            })
        }
        else if (!!search) {
            getCustomer({ variables: payload }).then(({ data }) => {
                setDataCrmGetUnifiedSuggested({ suggested: (data?.crmGetCustomers?.customers || [])?.map(item => ({ crmCustomer: item })), total: data?.crmGetCustomers?.total || 0 })
            }).catch(error => {
                setDataCrmGetUnifiedSuggested({ suggested: [], total: 0 })
            })
        }
    }, [search, limit, page])

    const [customers, total] = useMemo(() => {
        const __ = (dataCrmGetUnifiedSuggested?.suggested || [])?.map(item => ({ ...(item?.crmCustomer || {}), evidences: item?.evidences || [] }));
        const _customers = __;
        return [_customers, dataCrmGetUnifiedSuggested?.total || 0]
    }, [dataCrmGetUnifiedSuggested])

    return <div>
        <h6>{formatMessage({ defaultMessage: '1. Chọn khách hàng trùng lặp' })}</h6>
        <div className="d-flex pl-0 mt-4 mb-3" style={{ width: '50%', position: "relative" }}>
            <input
                type="text"
                className="form-control"
                placeholder={formatMessage({ defaultMessage: "Tìm thông tin khách hàng (theo CMND/CCCD, Mã số thuế, SĐT, Email)" })}
                style={{ height: 37, borderRadius: 0, paddingRight: "50px" }}
                onKeyDown={(e) => {
                    if (e.keyCode == 13) {
                        setSearch(e.target.value);
                        onSearch(e.target.value)
                    }
                }}
                onBlur={(e) => {
                    setSearch(e.target.value);
                    onSearch(e.target.value)
                }}
            />
            <span style={{ position: "absolute", right: 0, display: "flex", alignItems: "center", height: 37, cursor: "pointer" }}>
                <i className="flaticon2-search-1 icon-md mr-6"></i>
            </span>
        </div>
        <div className='mb-4'>
            <span className='d-flex align-items-center mb-3'><PeopleIcon />&nbsp;{formatMessage({ defaultMessage: 'Các khách hàng có khả năng trùng' })}</span>
            <TableCustomer
                customers={customers}
                total={total}
                loadingCustomers={loadingCustomers}
                page={page}
                limit={limit}
                setPage={setPage}
                setLimit={setLimit}
                optionsStore={optionsStore}
                optionsChannelCode={optionsChannelCode}
                handleMerge={{ ids, setIds, viewOnly: true }}
                optionsTags={[]}
                suggested={!!data?.isSuggested}
            />
        </div>
        <div className='pb-4 d-flex justify-content-end align-items-center'>
            {(loadingCustomers || loadingUnified) &&
                <div className="circle-progress mr-1 h-20px">
                    <div className="rotate-ifinite w-20px h-20px" />
                </div>}
            <button className='btn btn-light mr-3' onClick={() => {
                onCancel()
            }}>
                {formatMessage({ defaultMessage: 'Huỷ bỏ' })}
            </button>
            <button className='btn btn-primary'
                disabled={loadingCustomers || !ids?.length}
                onClick={() => {
                    onNext()
                }}>
                {formatMessage({ defaultMessage: 'Tiếp tục' })}
            </button>
        </div>

    </div>
}

const PeopleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-people" viewBox="0 0 16 16">
    <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1zm-7.978-1L7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002-.014.002zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4m3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6.936 9.28a6 6 0 0 0-1.23-.247A7 7 0 0 0 5 9c-4 0-5 3-5 4q0 1 1 1h4.216A2.24 2.24 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816M4.92 10A5.5 5.5 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275ZM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0m3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4" />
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

export default ModalMergeCustomer

let keys = {
    customer_service_merge: [
        "crmGetInfoUnifiedByCustomers",
        "crmGetUnifiedSuggested",
        "userGetSubUsers",
        "crmSaveCustomerUnified",
        "crmSaveCustomerTags",
        "sc_stores",
        "op_connector_channels",
        "crmGetTag",
        "crmGetProvince",
        "crmGetDistrict",
        "crmGetWards",
        "crmUnMergeCustomerToUnified"
    ]
}