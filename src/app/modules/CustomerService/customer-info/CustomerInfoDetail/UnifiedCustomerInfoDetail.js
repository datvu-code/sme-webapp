import { useLazyQuery, useQuery } from '@apollo/client';
import { groupBy } from 'lodash';
import 'rc-table/assets/index.css';
import React, { Fragment, memo, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useHistory, useParams } from 'react-router-dom';
import { Card, CardBody } from '../../../../../_metronic/_partials/controls';
import { useSubheader } from '../../../../../_metronic/layout';
import query_crmFindCustomerUnified from '../../../../../graphql/query_crmFindCustomerUnified';
import query_crmGetChannelCode from '../../../../../graphql/query_crmGetChannelCode';
import query_crmGetDistrict from '../../../../../graphql/query_crmGetDistrict';
import query_crmGetProvince from '../../../../../graphql/query_crmGetProvince';
import query_sc_stores_basic from '../../../../../graphql/query_sc_stores_basic';
import SectionUnifiedCustomerInfo from './SectionUnifiedCustomerInfo';
import SectionUnifiedCustomerOverview from './SectionUnifiedCustomerOverview';
import ModalMergeCustomer from '../dialogs/ModalMergeCustomer';
import query_crmGetTag from '../../../../../graphql/query_crmGetTag';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import query_crmGetWards from '../../../../../graphql/query_crmGetWards';

const UnifiedCustomerInfoDetail = () => {
    const params = useParams();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const [show, setShow] = useState(false)
    const [showMergeCustomer, setShowMergeCustomer] = useState(false)
    const { loading: loadingCrmFindCustomer, data: dataCrmFindCustomer } = useQuery(query_crmFindCustomerUnified, {
        variables: {
            id: Number(params?.id)
        },
        fetchPolicy: 'no-cache'
    });

    const { data: dataStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataCrmGetChannelCode } = useQuery(query_crmGetChannelCode, {
        fetchPolicy: "cache-and-network",
    });

    const { data: dataCrmGetProvince } = useQuery(query_crmGetProvince, {
        fetchPolicy: "cache-and-network",
    });

    const { data: dataCrmGetDistrict } = useQuery(query_crmGetDistrict, {
        fetchPolicy: "cache-and-network",
    });

    const [queryGetWards, { data: dataCrmGetWard }] = useLazyQuery(query_crmGetWards, {
        fetchPolicy: "cache-and-network",
    });

    const customer = useMemo(() => {
        if (!!dataCrmFindCustomer?.crmFindCustomerUnified) {
            queryGetWards({
                variables: {
                    district_code: dataCrmFindCustomer?.crmFindCustomerUnified?.district_code,
                    province_code: dataCrmFindCustomer?.crmFindCustomerUnified?.province_code,
                    is_new: dataCrmFindCustomer?.crmFindCustomerUnified?.is_new
                }
            });
        }
        return dataCrmFindCustomer?.crmFindCustomerUnified || {};
    }, [dataCrmFindCustomer]);

    useEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Thông tin khách hàng' }) },
            { title: customer?.name || '' },
        ])
    }, [customer]);

    const optionsStore = useMemo(() => {
        return dataStore?.sc_stores?.map(store => ({
            value: store?.id,
            label: store?.name,
            logo: dataStore?.op_connector_channels?.find(channel => channel?.code == store?.connector_channel_code)?.logo_asset_url,
            connector_channel_code: store?.connector_channel_code
        }));
    }, [dataStore]);

    const optionsProvince = useMemo(() => {
        return dataCrmGetProvince?.crmGetProvince?.map(province => ({
            value: province?.code,
            label: province?.name
        }));
    }, [dataCrmGetProvince]);

    const optionsDistrict = useMemo(() => {
        const opsParse = dataCrmGetDistrict?.crmGetDistrict?.map(district => ({
            value: district?.code,
            label: district?.full_name,
            province_code: district?.province_code,
        }));

        return groupBy(opsParse, 'province_code')
    }, [dataCrmGetDistrict]);

    const optionsWard = useMemo(() => {
        return dataCrmGetWard?.crmGetWards?.map(ward => ({
            value: ward?.code,
            label: ward?.name,
        }));
    }, [dataCrmGetWard]);

    const optionsChannelCode = useMemo(() => {
        return dataCrmGetChannelCode?.crmGetChannelCode?.map(channel => ({
            value: channel?.key,
            label: channel?.name,
            logo: channel?.url_logo
        }));
    }, [dataCrmGetChannelCode]);

    const numSuggested = useMemo(() => {
        return customer?.crmUnifiedSuggested?.length || 0;
    }, [customer]);

    const onSetShowMergeCustomer = (isSuggested = false) => {
        setShowMergeCustomer({
            unified_id: Number(params?.id),
            isSuggested,
            crm_customer_ids: (customer?.crmCustomer || []).map(item => item?.id),
            customer
        })
    }

    const { data: dataCrmGetTag } = useQuery(query_crmGetTag, {
        fetchPolicy: "cache-and-network",
    });

    const optionsTags = useMemo(() => {
        return dataCrmGetTag?.crmGetTag?.map(tag => ({
            value: tag?.id,
            label: tag?.title,
        }));
    }, [dataCrmGetTag]);

    return (
        <Fragment>
            <Helmet
                titleTemplate={'Thông tin khách hàng - UpS'}
                defaultTitle={'Thông tin khách hàng - UpS'}
            >
                <meta name="description" content={'Thông tin khách hàng - UpS'} />
            </Helmet>
            <AuthorizationWrapper keys={['customer_service_merge']}>
                {numSuggested > 0 && <div className='d-flex align-items-center mb-4 p-4 mx-0' style={{
                    borderLeft: "4px solid #fdc37f",
                    background: "rgb(253, 243, 200)",
                    color: "#935700",
                }}>
                    <div className='mr-2'>
                        <InfoIcon />
                    </div>
                    <div className='mr-4'>
                        <div style={{ fontWeight: 600 }}>
                            {formatMessage({ defaultMessage: 'Hệ thống phát hiện {num} khách hàng có khả năng trùng lặp' }, { num: numSuggested })}
                        </div>
                        <div>
                            {formatMessage({ defaultMessage: 'Kiểm tra và gộp khách hàng để đảm bảo dữ liệu nhất quán và quyền lợi khách hàng' })}
                        </div>
                    </div>
                    <div className='btn btn-primary' onClick={() => { onSetShowMergeCustomer(true) }}>
                        {formatMessage({ defaultMessage: 'Kiểm tra' })}
                    </div>
                </div>}
            </AuthorizationWrapper>
            <div className='row'>
                <div className='col-3'>
                    <Card>
                        <CardBody>
                            <SectionUnifiedCustomerInfo
                                loading={loadingCrmFindCustomer}
                                optionsProvince={optionsProvince}
                                optionsDistrict={optionsDistrict}
                                data={customer || {}}
                                show={show}
                                setShow={setShow}
                                optionsTags={optionsTags}
                                optionsWard={optionsWard}
                            />
                        </CardBody>
                    </Card>
                </div>
                <div className='col-9'>
                    <Card>
                        <CardBody>
                            <SectionUnifiedCustomerOverview
                                setOpenMergeCustomer={() => { onSetShowMergeCustomer(false) }}
                                loading={loadingCrmFindCustomer}
                                data={customer || {}}
                                optionsProvince={optionsProvince}
                                optionsDistrict={optionsDistrict}
                                optionsStore={optionsStore}
                                optionsChannelCode={optionsChannelCode}
                                show={show}
                                optionsTags={optionsTags}
                            />
                        </CardBody>
                    </Card>
                    <AuthorizationWrapper keys={['customer_service_customer_info_update']}>
                        <div className='mt-4 d-flex justify-content-end'>
                            <div className='btn btn-primary' onClick={() => { history.push(`/customer-service/edit-customer-info/${params?.id}`) }}>
                                {formatMessage({ defaultMessage: 'Sửa khách hàng' })}
                            </div>
                        </div>
                    </AuthorizationWrapper>
                </div>
            </div>
            {!!showMergeCustomer &&
                <ModalMergeCustomer
                    show={showMergeCustomer}
                    handleClose={() => setShowMergeCustomer(null)}
                    optionsStore={optionsStore}
                    optionsChannelCode={optionsChannelCode}
                />}
        </Fragment>
    )
};

const InfoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
</svg>
export default memo(UnifiedCustomerInfoDetail);
