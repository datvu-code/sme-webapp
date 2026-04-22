
import React, { useMemo, useState, useEffect } from 'react'
import { useLocation, useHistory } from 'react-router-dom';
import queryString from 'querystring';
import { CAMPAIGN_TYPE, SEARCH_TYPE_OPTIONS_LIVE, SEARCH_TYPE_OPTIONS_PRODUCT, STATUS_OPTIONS, SYNC_STATUS_OPTIONS } from '../constant/constant';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { ReSelectStandalone, Input } from '@/ui/common';

const CampaignFilter = ({ objective_type }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const qParam = params?.q || '';
    const [search, setSearch] = useState(qParam);

    // Sync search state with URL params when params change (but not when user is typing)
    useEffect(() => {
        setSearch(qParam);
    }, [qParam]);

    const optionsSearch = useMemo(() => {
        return objective_type == CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT ? SEARCH_TYPE_OPTIONS_PRODUCT : SEARCH_TYPE_OPTIONS_LIVE;
    }, [objective_type]);

    const search_type = useMemo(() => {
        return params?.search_type || optionsSearch[0].value;
    }, [params?.search_type, optionsSearch]);

    // Đặt giá trị mặc định là '' nếu không có trong URL
    const status = useMemo(() => {
        return params?.status || '';
    }, [params?.status]);

    // Đặt giá trị mặc định là '' nếu không có trong URL
    const sync_status = useMemo(() => {
        return params?.sync_status || '';
    }, [params?.sync_status]);

    return (
        <div className='d-flex align-items-center justify-content-between row tw-mb-8' style={{ width: '100%', paddingRight: 0, marginRight: 0 }}>
            {/* Select Search Type */}
            <div className='d-flex align-items-center row col-6'>
                <div className="col-4 pr-0" style={{ zIndex: 76 }}>
                    <ReSelectStandalone
                        isFilter
                        options={optionsSearch}
                        className="w-100 custom-select-order-filter"
                        style={{ borderRadius: 0 }}
                        value={optionsSearch.find((_op) => _op.value == search_type)}
                        onChange={(value) => {
                            if (!!value) {
                                history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, search_type: value.value, })}`);
                            } else {
                                history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, search_type: undefined, })}`);
                            }
                        }}
                        formatOptionLabel={(option) => <div>{option.label}</div>}
                    />
                </div>
                <div
                    className="col-8 pl-0"
                    style={{ height: "fit-content" }}
                >
                    <OverlayTrigger overlay={
                        <Tooltip>
                            {optionsSearch.find((_op) => _op.value == search_type)?.placeholder}
                        </Tooltip>
                    }>
                        <Input
                            type="text"
                            style={{
                                borderRadius: 0,
                                borderTopRightRadius: 4,
                                borderBottomRightRadius: 4,
                            }}
                            leftIcon={<i className="flaticon2-search-1 icon-md"></i>}
                            placeholder={optionsSearch.find((_op) => _op.value == search_type)?.placeholder}
                            onBlur={(e) => {
                                history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`);
                            }}
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                            }}
                            onKeyDown={(e) => {
                                if (e.keyCode == 13) {
                                    history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, q: e.target.value, })}`);
                                }
                            }} />
                    </OverlayTrigger>
                </div>
            </div>

            {/* Select Campaign Status */}
            <div className='d-flex align-items-center col-3'>
                <div className="pr-0 w-100 d-flex align-items-center" style={{ zIndex: 76 }}>
                    <span>{formatMessage({ defaultMessage: 'Trạng thái chiến dịch' })}</span>
                    <ReSelectStandalone
                        options={STATUS_OPTIONS}
                        className="tw-w-full"
                        value={STATUS_OPTIONS.find((_op) => _op.value == status)}
                        onChange={(value) => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, status: value.value, })}`);
                        }}
                    />
                </div>
            </div>

            {/* Select Sync Status */}
            <div className='d-flex align-items-center col-3'>
                <div className="pr-0 w-100 d-flex align-items-center" style={{ zIndex: 76 }}>
                    <span>{formatMessage({ defaultMessage: 'Trạng thái đồng bộ' })}</span>
                    <ReSelectStandalone
                        options={SYNC_STATUS_OPTIONS}
                        className="tw-w-full"
                        value={SYNC_STATUS_OPTIONS.find((_op) => _op.value == sync_status)}
                        onChange={(value) => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, sync_status: value.value, })}`);
                        }}
                    />
                </div>
            </div>
        </div>
    )
}

export default CampaignFilter