import queryString from 'querystring';
import React, { Fragment, useLayoutEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useLocation } from 'react-router-dom';
import { Card, CardBody } from '../../../../../_metronic/_partials/controls';
import { useSubheader } from '../../../../../_metronic/layout';
import TabHistory from './TabHistory';
import TabSetting from './TabSetting';
import TabUnifiedCustomerList, { TAB_HISTORY, TAB_INFO, TAB_SETTING } from './TabUnifiedCustomerList';
import { useMutation, useQuery } from '@apollo/client';
import mutate_crmExportCustomerUnified from "../../../../../graphql/mutate_crmExportCustomerUnified";
import query_crmGetTag from "../../../../../graphql/query_crmGetTag";
import { useToasts } from 'react-toast-notifications';
import { useHistory } from "react-router";
import Alert from '@/ui/common/Alert';
import Pagination from '@/ui/common/Pagination';
import FilterUnifiedCustomerInfo from '../components/FilterUnifiedCustomerInfo';
import ActionsUnifiedCustomerInfo from '../components/ActionsUnifiedCustomerInfo';
import TableUnifiedCustomerInfo from '../components/TableUnifiedCustomerInfo';

const UnifiedCustomerInfoList = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader();
    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Khách hàng' }) },
        ])
    }, []);

    const tab = useMemo(() => {
        return params?.tab || TAB_INFO
    }, [params?.tab])

    const search_type = useMemo(() => {
        return params?.search_type
    }, [params?.search_type])

    const q = useMemo(() => {
        return params?.q
    }, [params?.q])

    const sex = useMemo(() => {
        return Number(params?.sex)
    }, [params?.sex])

    const list_tag = useMemo(() => {
        if (!params?.tags) return [];
        return params.tags
            .split(',')
            .map(item => Number(item))
            .filter(item => !isNaN(item));
    }, [params?.tags]);

    const search = {
        search_type,
        q,
        sex,
        list_tag
    }

    const [crmExportCustomerUnified, { loading: loadingCrmExportCustomerUnified }] = useMutation(mutate_crmExportCustomerUnified, {
        onCompleted: data => {
            if (data?.crmExportCustomerUnified?.success) {
                addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất file khách hàng thành công' }), { appearance: 'success' })
                history.push('/customer-service/export-histories')
            } else {
                addToast(data?.crmExportCustomerUnified?.message || formatMessage({ defaultMessage: 'Gửi yêu cầu xuất file khách hàng không thành công' }), { appearance: 'error' })
            }
        },
        onError: error => {
            addToast(error.message || formatMessage({ defaultMessage: 'Gửi yêu cầu xuất file khách hàng không thành công' }), { appearance: 'error' })
        }
    });

    const [ids, setIds] = useState([]);
    const [pagination, setPagination] = useState(null);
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
                titleTemplate={formatMessage({ defaultMessage: "Khách hàng" }) + " - UpS"}
                defaultTitle={formatMessage({ defaultMessage: "Khách hàng" }) + " - UpS"}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Khách hàng" }) + " - UpS"} />
            </Helmet>
            <TabUnifiedCustomerList />

            {tab === TAB_INFO && (
                <Fragment>
                    <Alert
                        type="info"
                        message={formatMessage({ defaultMessage: 'Dữ liệu về đơn hàng, phản hồi khách hàng sẽ được cập nhật và tổng hợp thông tin định kỳ 1h/lần nên số liệu có thể bị lệch so với thực tế!' })}
                        className="tw-mb-4"
                    />
                    <div className="tw-bg-white tw-rounded-lg tw-shadow-sm tw-p-4">
                        <FilterUnifiedCustomerInfo optionsTags={optionsTags} />
                    </div>

                    <div className="tw-mt-4 tw-bg-white tw-rounded-lg tw-shadow-sm">
                        <ActionsUnifiedCustomerInfo
                            ids={ids}
                            setIds={setIds}
                            optionsTags={optionsTags}
                            search={search}
                            mutate={crmExportCustomerUnified}
                            loading={loadingCrmExportCustomerUnified}
                        />
                        <TableUnifiedCustomerInfo
                            ids={ids}
                            setIds={setIds}
                            optionsTags={optionsTags}
                            onPaginationChange={setPagination}
                        />
                    </div>

                    {pagination && (
                        <div className="tw-mt-3">
                            <Pagination
                                page={pagination.page}
                                totalPage={pagination.totalPage}
                                loading={pagination.loading}
                                limit={pagination.limit}
                                totalRecord={pagination.totalRecord}
                                count={pagination.count}
                                basePath={pagination.basePath}
                            />
                        </div>
                    )}
                </Fragment>
            )}

            {tab === TAB_HISTORY && (
                <Fragment>
                    <TabHistory />
                </Fragment>
            )}

            {tab === TAB_SETTING && (
                <Card>
                    <CardBody>
                        <TabSetting />
                    </CardBody>
                </Card>
            )}
        </Fragment>
    )
}

export default UnifiedCustomerInfoList;
