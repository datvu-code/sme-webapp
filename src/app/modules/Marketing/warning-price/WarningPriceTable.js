import queryString from 'query-string';
import React, { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from 'react-router-dom';
import WarningPriceTableDetail from './WarningPriceTableDetail';
import WarningPriceTableGeneral from './WarningPriceTableGeneral';
import { DETAIL_TAB, GENERAL_TAB, TAB_WARNING_PRICE } from './constant';
import { useQuery } from '@apollo/client';
import query_mktFindWarningSmePrice from '../../../../graphql/query_mktFindWarningSmePrice';
import dayjs from 'dayjs';
import { Tab } from '../../../../ui/common';
import Pagination from '@/ui/common/Pagination';

const WarningPriceTable = ({ dataStoreAndChannel }) => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { formatMessage } = useIntl();

    const currentTab = useMemo(() => {
        if (location.pathname == TAB_WARNING_PRICE) {
            return params?.tab || GENERAL_TAB
        }
        return ""
    }, [params?.tab, location?.pathname])

    const { data: __ } = useQuery(query_mktFindWarningSmePrice)
    const subTabs = useMemo(() => [
        { label: formatMessage({ defaultMessage: 'Tổng quan' }), value: GENERAL_TAB, isActive: (tab) => tab.value === currentTab },
        { label: formatMessage({ defaultMessage: 'Chi tiết vi phạm' }), value: DETAIL_TAB, isActive: (tab) => tab.value === currentTab },
    ], [currentTab, formatMessage])

    const handleSubTabClick = (tab) => {
        history.push(`${location.pathname}?${queryString.stringify({
            ...params,
            page: 1,
            limit: 25,
            tab: tab?.value
        })}`);
    }

    const [pagination, setPagination] = useState(null);

    return (
        <>
            <div className="mt-4 tw-bg-white tw-rounded-lg tw-shadow-sm">
                <div className="d-flex w-100 align-items-center justify-content-between tw-flex-nowrap tw-gap-4 tw-px-4 tw-pt-4" style={{ zIndex: 1 }}>
                    <Tab tabs={subTabs} onTabClick={handleSubTabClick} />
                    <span id="updated_at" className="tw-text-body tw-text-sm tw-flex-shrink-0">
                        {formatMessage({ defaultMessage: `Thời gian cập nhật:` })}{" "}
                        {!!__?.mktFindWarningSmePrice?.updated_at
                            ? dayjs(__?.mktFindWarningSmePrice?.updated_at).format("DD/MM/YYYY HH:mm")
                            : "--"}
                    </span>
                </div>
                <div className="col mt-4 tw-px-0 tw-pb-4">
                    {currentTab == GENERAL_TAB && (
                        <WarningPriceTableGeneral
                            dataStoreAndChannel={dataStoreAndChannel}
                            onPaginationChange={setPagination}
                        />
                    )}
                    {currentTab == DETAIL_TAB && (
                        <WarningPriceTableDetail
                            dataStoreAndChannel={dataStoreAndChannel}
                            onPaginationChange={setPagination}
                        />
                    )}
                </div>
            </div>
            {pagination && (
                <div className="tw-mt-4">
                    <Pagination
                        page={pagination.page}
                        totalPage={pagination.totalPage}
                        limit={pagination.limit}
                        totalRecord={pagination.totalRecord}
                        count={pagination.count}
                        loading={pagination.loading}
                        basePath={pagination.basePath}
                        showOptions={pagination.showOptions}
                    />
                </div>
            )}
        </>
    )
}

export default WarningPriceTable
