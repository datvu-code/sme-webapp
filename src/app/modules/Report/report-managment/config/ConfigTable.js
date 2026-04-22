import React, { memo, Fragment, useLayoutEffect, useMemo, useCallback } from 'react';
import { useSubheader } from "../../../../../_metronic/layout";
import _ from 'lodash';
import { FormattedMessage, useIntl } from 'react-intl';
import { useLocation, useHistory } from 'react-router-dom'
import queryString from 'querystring'
import { Card, CardBody, CardHeader } from '../../../../../_metronic/_partials/controls';
import { useMutation, useQuery } from '@apollo/client';
import query_vrGetAllTemplateReport from '../../../../../graphql/query_vrGetAllTemplateReport';
import LoadingDialog from '../../../FrameImage/LoadingDialog';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { OverlayTrigger, Popover, Tooltip } from 'react-bootstrap';
import query_sc_stores_basic from '../../../../../graphql/query_sc_stores_basic';
import clsx from 'clsx';
import dayjs from 'dayjs';
import query_vrGetStatusConfigPlanReport from '../../../../../graphql/query_vrGetStatusConfigPlanReport';
import mutate_vfUpdateStatusConfigPlanReport from '../../../../../graphql/mutate_vfUpdateStatusConfigPlanReport';
import { useToasts } from 'react-toast-notifications';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import SVG from "react-inlinesvg";
import { TableBasic } from '../../../../../ui/common';
import { DropdownWrapper } from '../../../../../ui/common';

export default memo(() => {
    const { formatMessage } = useIntl();
    const history = useHistory()
    const { addToast } = useToasts()

    const { data, loading, error } = useQuery(query_vrGetAllTemplateReport, {
        fetchPolicy: 'cache-and-network'
    })

    const { data: dataStatus, loading: loadingDataStatus } = useQuery(query_vrGetStatusConfigPlanReport, {
        fetchPolicy: 'cache-and-network'
    })

    const [vfUpdateStatusConfigPlanReport, { loading: loadingVfUpdateStatusConfigPlanReport }] = useMutation(mutate_vfUpdateStatusConfigPlanReport, {
        awaitRefetchQueries: true,
        refetchQueries: ['vrGetStatusConfigPlanReport', 'vrGetAllTemplateReport']
    })

    const { data: dataStores, loading: loadingStores } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order',
            context_channel: 'order'
        },
        fetchPolicy: 'cache-and-network'
    });

    const stores = useCallback((storeIds) => {
        if (!dataStores || dataStores?.sc_stores?.length == 0) return [];
        const mappedStores = dataStores?.sc_stores
            ?.filter(store => storeIds?.includes(store?.id))
            ?.map(store => {
                const channel = dataStores?.op_connector_channels?.find(cn => cn?.code == store?.connector_channel_code)
                return {
                    ...store,
                    logoChannel: channel?.logo_asset_url
                }
            })

        return mappedStores
    }, [dataStores]);

    const templates = useMemo(() => {
        return data?.vrGetAllTemplateReport?.list_template || [];
    }, [data?.vrGetAllTemplateReport?.list_template]);

    const columns = useMemo(() => {
        return [
            {
                key: 'name',
                title: formatMessage({ defaultMessage: "Tên mẫu" }),
            },
            {
                key: 'stores',
                title: formatMessage({ defaultMessage: "Gian hàng áp dụng" }),
                align: 'center',
            },
            {
                key: 'created_at',
                title: formatMessage({ defaultMessage: "Thời gian tạo" }),
                align: 'center',
            },
            {
                key: 'updated_at',
                title: formatMessage({ defaultMessage: "Thời gian cập nhật" }),
                align: 'center',
            },
            {
                key: 'actions',
                title: formatMessage({ defaultMessage: "Thao tác" }),
                width: 150,
                align: 'center',
            },
        ];
    }, [formatMessage]);

    const renderBody = useCallback(
        (data) =>
            data.map((template, index) => {
                const storeList = stores(template?.stores);
                return (
                    <tr key={index} className="borderRight" style={{ borderBottom: '0.5px solid #d9d9d9' }}>
                        <td style={{ borderLeft: '1px solid #d9d9d9' }}>{template?.name}</td>
                        <td className="text-center">
                            <OverlayTrigger
                                className='cursor-pointer'
                                rootClose
                                trigger="click"
                                placement="bottom"
                                overlay={
                                    <Popover className='mt-2' style={{ minWidth: 250 }}>
                                        <Popover.Content>
                                            {!!storeList?.length && storeList?.map((store, idx) => {
                                                return (
                                                    <div key={idx} className="d-flex flex-column">
                                                        <div className={clsx('d-flex justify-content-between align-items-center', storeList?.length - 1 != idx && 'mb-4')}>
                                                            <div className='d-flex align-items-center'>
                                                                <img
                                                                    src={toAbsoluteUrl(`/media/logo_${store?.connector_channel_code}.png`)}
                                                                    style={{ width: 20, height: 20, objectFit: "contain" }}
                                                                />
                                                                <span className='fs-14 ml-2'>{store?.name}</span>
                                                                {store?.status == 2 && (
                                                                    <span className='ml-2' style={{ position: 'relative', top: -3 }}>
                                                                        <OverlayTrigger
                                                                            overlay={
                                                                                <Tooltip title=''>
                                                                                    <FormattedMessage defaultMessage="Gian hàng đã bị mất kết nối" />
                                                                                </Tooltip>
                                                                            }
                                                                        >
                                                                            <SVG src={toAbsoluteUrl("/media/svg/ic-warning.svg")} />
                                                                        </OverlayTrigger>
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            {loadingStores && (
                                                <div className='d-flex justify-content-center align-items-center my-4'>
                                                    <span className="spinner spinner-primary" style={{ position: 'relative', right: 10 }} />
                                                </div>
                                            )}
                                        </Popover.Content>
                                    </Popover>
                                }
                            >
                                <span className='cursor-pointer text-primary'>
                                    {formatMessage({ defaultMessage: '{count} gian hàng' }, { count: storeList?.length })}
                                </span>
                            </OverlayTrigger>
                        </td>
                        <td className="text-center">{dayjs(template?.created_at).format('DD/MM/YYYY HH:mm')}</td>
                        <td className="text-center">{dayjs(template?.updated_at).format('DD/MM/YYYY HH:mm')}</td>
                        <td className="text-center">
                            <AuthorizationWrapper keys={['report_management_config']}>
                                <DropdownWrapper
                                    toggle={formatMessage({ defaultMessage: 'Chọn' })}
                                    variant="outline"
                                    drop="down"
                                    options={[
                                        {
                                            label: formatMessage({ defaultMessage: 'Xem chi tiết' }),
                                            onClick: () => {
                                                history.push({
                                                    pathname: '/report/detail-template',
                                                    state: {
                                                        id: template?.id,
                                                        isCopy: false
                                                    }
                                                });
                                            },
                                        },
                                        {
                                            label: formatMessage({ defaultMessage: 'Sao chép' }),
                                            onClick: () => {
                                                history.push({
                                                    pathname: '/report/detail-template',
                                                    state: {
                                                        id: template?.id,
                                                        isCopy: true
                                                    }
                                                });
                                            },
                                        },
                                    ]}
                                />
                            </AuthorizationWrapper>
                        </td>
                    </tr>
                );
            }),
        [stores, loadingStores, formatMessage, history]
    );

    return (
        <Card>
            <CardHeader>
                <div className='d-flex align-items-center'>
                    <strong style={{ fontSize: 16 }}>{formatMessage({ defaultMessage: 'Thông tin gian hàng cấu hình' })}</strong>
                </div>
            </CardHeader>
            <CardBody>
                <LoadingDialog show={loading || loadingStores || loadingDataStatus || loadingVfUpdateStatusConfigPlanReport} />
                <AuthorizationWrapper keys={['report_management_config']}>
                    <div className='mb-4 d-flex align-items-center'>
                        <strong style={{ fontSize: 14 }}>{formatMessage({ defaultMessage: 'Cấu hình mẫu báo cáo' })}</strong>
                        <div className='ml-4'>
                            <span className={`switch prd-new`}>
                                <label className="product-stores-swbtn">
                                    <input
                                        type={'checkbox'}
                                        style={{ background: '#F7F7FA', border: 'none' }}
                                        onChange={async () => {
                                            let { data } = await vfUpdateStatusConfigPlanReport({
                                                variables: {
                                                    status: dataStatus?.vrGetStatusConfigPlanReport?.status ? 0 : 1
                                                }
                                            })
                                            if (data?.vfUpdateStatusConfigPlanReport?.success) {
                                                addToast(formatMessage({ defaultMessage: 'Cập nhật cấu hình mẫu báo cáo thành công' }), { appearance: 'success' })
                                            } else {
                                                addToast(data?.vfUpdateStatusConfigPlanReport?.message || formatMessage({ defaultMessage: 'Cập nhật cấu hình mẫu báo cáo thất bại' }), { appearance: 'error' })
                                            }
                                        }}
                                        checked={dataStatus?.vrGetStatusConfigPlanReport?.status}
                                    />
                                    <span></span>
                                </label>
                            </span>
                        </div>
                        <span className='ml-4'>{formatMessage({ defaultMessage: 'Chạy dữ liệu' })}</span>
                    </div>
                </AuthorizationWrapper>
                <TableBasic
                    columns={columns}
                    data={templates}
                    renderBody={renderBody}
                    loading={loading || loadingStores}
                    error={error}
                    emptyMessage={formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}
                    headerStickyTop="44px"
                />
            </CardBody>
        </Card>
    )
})
