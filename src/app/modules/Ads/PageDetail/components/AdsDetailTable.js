import React, { useMemo } from 'react'
import { useIntl } from 'react-intl'
import { Card, CardBody } from '../../../../../_metronic/_partials/controls';
import Table from 'rc-table';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import Pagination from '../../../../../components/Pagination';
import { useQuery } from '@apollo/client';
import queryString from 'querystring';
import { useLocation } from 'react-router-dom';
import query_adsGetListCampaignItem from '../../../../../graphql/query_adsGetListCampaignItem';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import { CAMPAIGN_TYPE, GMV_MAX, LIMIT_DEFAULT, PAGE_DEFAULT } from '../../PageList/constant/constant';
import { useAdsFilter } from '../../hooks/useAdsFilter';
import useAdsDetailColumn from './AdsDetailColumn';
import useDetailCampaign from '../../hooks/useDetailCampaign';

const AdsDetailTable = ({ objective_type, id }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    // Get payload from filter hook
    const { payload } = useAdsFilter();

    // Get SME products for current campaign to filter table data
    const { smeProducts } = useDetailCampaign(id, objective_type);

    // State - Page and limit from URL params
    const page = useMemo(() => {
        try {
            let _page = Number(params?.page);
            if (!Number.isNaN(_page)) {
                return Math.max(PAGE_DEFAULT, _page);
            } else {
                return PAGE_DEFAULT;
            }
        } catch (error) {
            return PAGE_DEFAULT;
        }
    }, [params?.page]);

    const limit = useMemo(() => {
        try {
            let _value = Number(params?.limit);
            if (!Number.isNaN(_value)) {
                return Math.max(LIMIT_DEFAULT, _value);
            } else {
                return LIMIT_DEFAULT;
            }
        } catch (error) {
            return LIMIT_DEFAULT;
        }
    }, [params?.limit]);

    // Call API with payload
    const { data, loading: isLoading } = useQuery(query_adsGetListCampaignItem, {
        variables: {
            page: page,
            per_page: limit,
            search: {
                campaign_type: GMV_MAX,
                objective_type: objective_type,
                ...payload,
            }
        },
        fetchPolicy: 'cache-and-network',
        skip: !payload?.list_campaign_id || payload.list_campaign_id.length === 0,
    });

    const listAds = useMemo(() => {
        return data?.adsGetListCampaignItem?.data || [];
    }, [data]);

    // Filter ads by products that exist in smeProducts (match by ref_id vs item_id)
    const filteredListAds = useMemo(() => {
        if (!Array.isArray(listAds)) return [];
        if (!Array.isArray(smeProducts) || smeProducts.length == 0) return [];

        const productIdSet = new Set(smeProducts.map(p => String(p.ref_id)));
        return listAds.filter(item => productIdSet.has(String(item.item_id)));
    }, [listAds, smeProducts]);

    const totalRecord = useMemo(() => {
        if (objective_type == CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT) {
            return filteredListAds?.length || 0;
        } else {
            return data?.adsGetListCampaignItem?.total || 0;
        }
    }, [filteredListAds, data, objective_type]);

    const totalPage = useMemo(() => {
        return data?.adsGetListCampaignItem?.page ? Math.ceil(totalRecord / limit) : 0;
    }, [totalRecord, limit]);

    // Get columns from useAdsDetailColumn hook
    const columns = useAdsDetailColumn({ objective_type, id });

    // Get current tab info based on objective_type
    const currentTab = useMemo(() => {
        if (objective_type === CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT) {
            return {
                value: CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT,
                title: formatMessage({ defaultMessage: 'Sản phẩm' })
            };
        } else if (objective_type === CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE) {
            return {
                value: CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE,
                title: formatMessage({ defaultMessage: 'Phiên phát trực tiếp' })
            };
        }
        return null;
    }, [objective_type, formatMessage]);

    return (
        <Card>
            <CardBody>
                <LoadingDialog show={isLoading} />
                <div>
                    {/*Tab*/}
                    {currentTab && (
                        <ul className="nav nav-tabs mb-8" style={{ flex: 1 }}>
                            <li className="nav-item">
                                <span className="nav-link active">
                                    {currentTab.title} {`(${totalRecord})`}
                                </span>
                            </li>
                        </ul>
                    )}

                    {/* Table */}
                    <Table
                        className="upbase-table upbase-table--row-border"
                        style={isLoading ? { opacity: 0.4 } : {}}
                        columns={columns}
                        data={objective_type == CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT ? filteredListAds : listAds}
                        emptyText={
                            <div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                <img src={toAbsoluteUrl("/media/empty.png")} alt='' width={80} />
                                <span className='mt-4'>
                                    {objective_type == CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT ? formatMessage({ defaultMessage: 'Chưa có thông tin sản phẩm' }) : formatMessage({ defaultMessage: 'Chưa có thông tin phiên phát trực tiếp' })}
                                </span>
                            </div>
                        }
                        tableLayout="auto"
                        sticky={{ offsetHeader: 45 }}
                        scroll={{ x: 'max-content' }}
                    />
                </div>

                {/* Pagination */}
                {filteredListAds?.length > 0 && (
                    <div style={{ marginLeft: '-0.75rem', marginRight: '-0.75rem' }}>
                        <Pagination
                            page={page}
                            totalPage={totalPage}
                            loading={isLoading}
                            limit={limit}
                            totalRecord={totalRecord}
                            count={filteredListAds?.length}
                            basePath={location.pathname}
                            isShowEmpty={false}
                        />
                    </div>
                )}
            </CardBody>
        </Card>
    );
}

export default AdsDetailTable;