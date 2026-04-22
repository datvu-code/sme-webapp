import React, { Fragment, useMemo, useState } from 'react'
import style from '../../styles/AdsListRule.module.css';
import { GROUP_AUTO_CONDITION_STATUS, GROUP_AUTO_INIT_STATUS, RULES_CONFIG, RULES_STATUS } from '../../constants/AdsRuleConstant';
import AuthorizationWrapper from '../../../../../../components/AuthorizationWrapper';
import { useIntl } from 'react-intl';
import ModalConfirmRemove from '../../components/modal/ModalConfirmRemove';
import { useStoreMapData } from '../../hooks/useStoreMapData';
import dayjs from 'dayjs';
import ModalConfirmActive from '../../components/modal/ModalConfirmActive';
import useListRule from '../../hooks/useListRule';
import queryString from 'querystring';
import { useHistory, useLocation } from 'react-router-dom';
import { ADS_ROUTES } from '../../../../../../_metronic/layout/components/aside/routes';
import mutate_adsUpdateStatusRuleAdjustment from '../../../../../../graphql/mutate_adsUpdateStatusRuleAdjustment';
import { useMutation } from '@apollo/client';
import mutate_adsDeleteRuleAdjustment from '../../../../../../graphql/mutate_adsDeleteRuleAdjustment';
import { useToasts } from 'react-toast-notifications';
import { useSelector } from 'react-redux';
import { Button, DropdownWrapper, TableBasic } from '@/ui/common';
import { SwitchStandalone } from '@/ui/common/Switch';

const DEFAULT_PER_PAGE = 25
const DEFAULT_PAGE = 1

const TableSection = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const location = useLocation();
    const history = useHistory();
    const [showModalConfirmRemove, setShowModalConfirmRemove] = useState(false);
    const [showModalConfirmActive, setShowModalConfirmActive] = useState(false);
    const [activeStatus, setActiveStatus] = useState(null);
    const [selectedRuleId, setSelectedRuleId] = useState(null);
    const [selectedRuleStatus, setSelectedRuleStatus] = useState(null);

    const params = queryString.parse(location.search.slice(1, 100000));
    const qParam = params?.q || '';

    const { user } = useSelector((state) => state.auth);

    const isPermissionAction = useMemo(() => {
        return !user?.is_subuser || user?.permissions?.includes('list_rules_action');
    }, [user?.permissions]);

    // Parse status: undefined hoặc '' → không gửi status, còn lại parse thành number
    const statusParam = useMemo(() => {
        if (params?.status === undefined || params?.status === '') {
            return undefined; // Không có status → không gửi trong search
        }
        return Number(params.status); // 0, 1, etc.
    }, [params?.status]);

    // Parse advertiser_ids từ URL params
    const advertiserIdsParam = useMemo(() => {
        if (!params?.advertiser_ids) return undefined;
        // Nếu là string, parse thành array
        if (typeof params.advertiser_ids === 'string') {
            const ids = params.advertiser_ids.split(',').map(id => Number(id.trim())).filter(id => !isNaN(id));
            return ids.length > 0 ? ids : undefined;
        }
        // Nếu là array, parse từng phần tử
        if (Array.isArray(params.advertiser_ids)) {
            const ids = params.advertiser_ids.map(id => Number(id)).filter(id => !isNaN(id));
            return ids.length > 0 ? ids : undefined;
        }
        return undefined;
    }, [params?.advertiser_ids]);

    // Tạo search object dựa trên các params: { q: String, status: Int, advertiser_ids: [Int] }
    const searchParams = React.useMemo(() => {
        const searchObj = {};
        if (qParam) searchObj.q = qParam; // q: String
        if (statusParam !== undefined) searchObj.status = statusParam; // status: Int
        if (advertiserIdsParam && advertiserIdsParam.length > 0) searchObj.advertiser_ids = advertiserIdsParam; // advertiser_ids: [Int]
        return Object.keys(searchObj).length > 0 ? searchObj : null;
    }, [qParam, statusParam, advertiserIdsParam]);

    const { dataListRule, loadingGetListRule, refetchListRule, total, page, limit } = useListRule({
        page: params?.page ? Number(params.page) : DEFAULT_PAGE,
        per_page: params?.limit ? Number(params.limit) : (params?.per_page ? Number(params.per_page) : DEFAULT_PER_PAGE),
        search: searchParams,
    });

    const [mutateUpdateStatusRuleAdjustment, { loading: loadingUpdateStatusRuleAdjustment }] = useMutation(mutate_adsUpdateStatusRuleAdjustment);
    const handleConfirmActive = () => {
        if (!selectedRuleId || activeStatus == null) {
            setShowModalConfirmActive(false)
            return
        }

        mutateUpdateStatusRuleAdjustment({
            variables: {
                id: selectedRuleId,
                status: activeStatus,
            },
            onCompleted: () => {
                setShowModalConfirmActive(false)
                setSelectedRuleId(null)
                setActiveStatus(null)
                refetchListRule()
                addToast(formatMessage({ defaultMessage: 'Cập nhật trạng thái quy tắc thành công' }), {
                    appearance: 'success'
                })
            }
        })
    }

    const [mutateDeleteRuleAdjustment, { loading: loadingDeleteRuleAdjustment }] = useMutation(mutate_adsDeleteRuleAdjustment);
    const handleConfirmRemove = () => {
        if (!selectedRuleId) {
            setShowModalConfirmRemove(false)
            return
        }

        mutateDeleteRuleAdjustment({
            variables: {
                id: selectedRuleId,
            },
            onCompleted: () => {
                setShowModalConfirmRemove(false)
                setSelectedRuleId(null)
                setSelectedRuleStatus(null)
                refetchListRule()
                addToast(formatMessage({ defaultMessage: 'Xóa quy tắc thành công' }), {
                    appearance: 'success'
                })
            }
        })
    }

    const storeMap = useStoreMapData();

    const columns = useMemo(() => {
        return [
            {
                title: 'Tên quy tắc',
                key: 'name',
                width: '20%',
                dataIndex: 'name',
                align: 'left',
                render: (value) => {
                    return (
                        <span className='line-clamp-single-line' style={{ maxWidth: 250 }} title={value}>{value || '--'}</span>
                    )
                }
            },
            {
                title: 'Mục tiêu áp dụng',
                dataIndex: 'campaign',
                key: 'campaign',
                width: '17%',
                align: 'left',
                render: (value, record) => {
                    // Convert sang string để đảm bảo lookup thành công (Map key có thể là string hoặc number)
                    const refStoreId = record?.campaign?.ref_store_id ? String(record.campaign.ref_store_id) : '';
                    // Kiểm tra storeMap là Map instance trước khi gọi .get()
                    const store = storeMap && storeMap instanceof Map ? storeMap.get(refStoreId) : undefined;

                    return (
                        <div>
                            <div className='line-clamp-single-line' style={{ maxWidth: 200 }} title={record?.campaign?.name}>{record?.campaign?.name || '--'}</div>
                            <div className={`line-clamp-single-line ${style['campaign-id']}`} style={{ maxWidth: 200 }} title={record?.campaign?.ref_id}>{record?.campaign?.ref_id}</div>
                            <div className={style['info-store']}>
                                {store?.logo_asset_url && (
                                    <img
                                        src={store.logo_asset_url}
                                        alt=""
                                        style={{ width: 16, height: 16, objectFit: 'cover' }}
                                    />
                                )}
                                <span style={{ fontSize: 12 }}>{store?.name || '--'}</span>
                            </div>
                        </div>
                    )
                }
            },
            {
                title: 'Cấu hình',
                dataIndex: '',
                key: 'config',
                width: '16%',
                align: 'left',
                render: (value, record) => {
                    const configTags = [];

                    // Hiển thị "Ngân sách và ROAS tự động" nếu group_auto_init_status === 1
                    if (record?.group_auto_init_status == GROUP_AUTO_INIT_STATUS.ENABLE && RULES_CONFIG[1]) {
                        configTags.push({ value: GROUP_AUTO_INIT_STATUS.ENABLE, ...RULES_CONFIG[1] });
                    }

                    // Hiển thị "Điều chỉnh theo điều kiện" nếu group_auto_condition_status === 1
                    if (record?.group_auto_condition_status == GROUP_AUTO_CONDITION_STATUS.ENABLE && RULES_CONFIG[2]) {
                        configTags.push({ value: GROUP_AUTO_CONDITION_STATUS.ENABLE, ...RULES_CONFIG[2] });
                    }

                    if (configTags.length === 0) return '--';

                    return (
                        <div className={style.container}>
                            {configTags.map((configItem) => (
                                <span
                                    key={configItem.value}
                                    className={style.tag}
                                >
                                    {configItem.messageKey}
                                </span>
                            ))}
                        </div>
                    );
                },
            },
            {
                title: 'Trạng thái',
                dataIndex: 'status',
                key: 'status',
                width: '8%',
                align: 'center',
                render: (value, record) => {
                    return (
                        // <div className={style['switch-container']}>
                        //     <span className="switch text-center" style={{ transform: 'scale(0.85)' }}>
                        //         <label>
                        //             <input
                        //                 type="checkbox"
                        //                 checked={value == RULES_STATUS.ACTIVE}
                        //                 disabled={!isPermissionAction}
                        //                 onChange={e => {
                        //                     e.stopPropagation();
                        //                     const targetStatus =
                        //                         value == RULES_STATUS.ACTIVE
                        //                             ? RULES_STATUS.INACTIVE
                        //                             : RULES_STATUS.ACTIVE

                        //                     setSelectedRuleId(record.id)
                        //                     setActiveStatus(targetStatus)
                        //                     setShowModalConfirmActive(true)
                        //                 }}
                        //             />
                        //             <span />
                        //         </label>
                        //     </span>
                        // </div>
                        <div className={style['switch-container']}>
                            <SwitchStandalone
                                name={`rules-status-${record?.id}`}
                                checked={value == RULES_STATUS.ACTIVE}
                                size="default"
                                disabled={!isPermissionAction}
                                onChange={(nextChecked) => {
                                    const targetStatus = nextChecked
                                        ? RULES_STATUS.ACTIVE
                                        : RULES_STATUS.INACTIVE;

                                    setSelectedRuleId(record.id);
                                    setActiveStatus(targetStatus);
                                    setShowModalConfirmActive(true);
                                }}
                            />
                        </div>
                    )
                }
            },
            {
                title: 'Lần chạy gần nhất',
                dataIndex: 'last_time',
                key: 'last_time',
                width: '13%',
                align: 'left',
                render: (value) => {
                    return (
                        <span>{value || '--'}</span>
                    )
                }
            },
            {
                title: 'Cập nhật',
                dataIndex: 'updated_at',
                key: 'updated_at',
                width: '10%',
                align: 'left',
                render: (value) => {
                    if (!value) return '--';
                    return (
                        <span>{dayjs(value).format('DD/MM/YYYY HH:mm:ss')}</span>
                    )
                }
            },
            {
                title: 'Tài khoản quảng cáo',
                dataIndex: 'advertiser',
                key: 'advertiser',
                width: '14%',
                align: 'left',
                render: (value) => {
                    return (
                        <span>{value?.name || '--'}</span>
                    )
                }
            },
            {
                title: <span style={{ whiteSpace: "nowrap" }}>{formatMessage({ defaultMessage: 'Thao tác' })}</span>,
                dataIndex: 'action',
                key: 'action',
                width: '11%',
                align: 'center',
                render: (value, record) => {
                    return (
                        <AuthorizationWrapper keys={['list_rules_action']}>
                            {/* <Dropdown drop='down'>
                                <Dropdown.Toggle className='btn-outline-secondary'>
                                    {formatMessage({ defaultMessage: 'Chọn' })}
                                </Dropdown.Toggle>
                                <PortalDropdownMenu>
                                    <AuthorizationWrapper keys={['list_rules_action']}>
                                        <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                                            history.push(`${ADS_ROUTES.RULES_EDIT.replace(":id", record.id)}`);
                                        }}>
                                            {formatMessage({ defaultMessage: 'Chỉnh sửa' })}
                                        </Dropdown.Item>
                                    </AuthorizationWrapper>
                                    <AuthorizationWrapper keys={['list_rules_action']}>
                                        <Dropdown.Item
                                            className="mb-1 d-flex"
                                            onClick={() => {
                                                history.push(`${ADS_ROUTES.RULES_COPY.replace(":id", record.id)}`);
                                            }}
                                        >
                                            {formatMessage({ defaultMessage: 'Sao chép' })}
                                        </Dropdown.Item>

                                    </AuthorizationWrapper>
                                    <AuthorizationWrapper keys={['list_rules_action']}>
                                        <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                                            setSelectedRuleId(record.id)
                                            setSelectedRuleStatus(record.status)
                                            setShowModalConfirmRemove(true)
                                        }}>
                                            {formatMessage({ defaultMessage: 'Xóa' })}
                                        </Dropdown.Item>
                                    </AuthorizationWrapper>
                                </PortalDropdownMenu>
                            </Dropdown> */}
                            <DropdownWrapper
                                toggle={formatMessage({ defaultMessage: 'Chọn' })}
                                variant='default'
                                options={[
                                    {
                                        authKeys: ['list_rules_action'],
                                        label: formatMessage({ defaultMessage: 'Chỉnh sửa' }),
                                        onClick: () => {
                                            history.push(`${ADS_ROUTES.RULES_EDIT.replace(":id", record.id)}`);
                                        }
                                    },
                                    {
                                        authKeys: ['list_rules_action'],
                                        label: formatMessage({ defaultMessage: 'Sao chép' }),
                                        onClick: () => {
                                            history.push(`${ADS_ROUTES.RULES_COPY.replace(":id", record.id)}`);
                                        }
                                    },
                                    {
                                        authKeys: ['list_rules_action'],
                                        label: formatMessage({ defaultMessage: 'Xóa' }),
                                        onClick: () => {
                                            setSelectedRuleId(record.id)
                                            setSelectedRuleStatus(record.status)
                                            setShowModalConfirmRemove(true)
                                        }
                                    },
                                    {
                                        authKeys: ['list_rules_view'],
                                        label: formatMessage({ defaultMessage: 'Lịch sử thực thi' }),
                                        onClick: () => {
                                            history.push(`${ADS_ROUTES.RULES_HISTORY}?rule_id=${record.id}`);
                                        }
                                    }

                                ]}
                            />
                        </AuthorizationWrapper>
                    )
                }
            }
        ]
    }, [storeMap, formatMessage]);

    const loading = loadingGetListRule || loadingUpdateStatusRuleAdjustment || loadingDeleteRuleAdjustment;

    return (
        <Fragment>
            
            <TableBasic
                columns={columns}
                data={dataListRule || []}
                loading={loading}
                emptyMessage={formatMessage({ defaultMessage: 'Chưa có thông tin danh sách quy tắc' })}
                rowKey="id"
                tableStyle={{ fontSize: 14 }}
                headerSticky={true}
                headerStickyTop={60}
                pagination={{
                    page,
                    totalPage: Math.ceil(total / limit),
                    limit,
                    totalRecord: total,
                    count: dataListRule?.length || 0,
                    loading,
                    basePath: location.pathname,
                }}
            />
            {showModalConfirmRemove && <ModalConfirmRemove show={showModalConfirmRemove} onHide={() => {
                setShowModalConfirmRemove(false)
                setSelectedRuleId(null)
                setSelectedRuleStatus(null)
            }} onConfirm={handleConfirmRemove} status={selectedRuleStatus} />}
            {showModalConfirmActive && <ModalConfirmActive show={showModalConfirmActive} onHide={() => setShowModalConfirmActive(false)} onConfirm={handleConfirmActive} status={activeStatus} />}
        </Fragment>
    )
}

export default TableSection