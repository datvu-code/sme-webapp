import { useQuery } from "@apollo/client";
import queryString from 'querystring';
import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Helmet } from 'react-helmet-async';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import { TABS_CAMPAIGN } from "../Constants";
import CampaignTemplateTable from "./CampaignTemplateTable";
import Filter from "./Filter";
import Table from "./Table";
import ModalResultAction from "./ModalResultAction";
import { OPTIONS_TYPE_MARKETING2 } from "../contexts/marketing-constants";
import { Alert, Tab } from "../../../../ui/common";
import useTrackingGA4 from "../../../../hooks/useTrackingGA4";

export default memo(() => {
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader()
    const history = useHistory();
    const [valueRangeTime, setValueRangeTime] = useState([]);
    const { formatMessage } = useIntl()
    const [dataResults, setDataResults] = useState(null)
    const { trackView } = useTrackingGA4("sale_list");
    const trackedKeyRef = useRef(null);
    useLayoutEffect(() => {
        setBreadcrumbs([{ title: formatMessage({ defaultMessage: 'Khuyến mãi sàn' }) }])
    }, []);

    useEffect(() => {
        const campaignType = params?.typeCampaign || 'single';
        const trackedKey = `${location.pathname}|${campaignType}`;
        if (trackedKeyRef.current === trackedKey) return;
        trackedKeyRef.current = trackedKey;

        trackView({
            campaign_type: campaignType,
            page_title: 'UpS - ' + formatMessage({ defaultMessage: 'Chương trình khuyến mãi' }),
        });
    }, [location.pathname, params?.typeCampaign, trackView, formatMessage]);
    const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
        fetchPolicy: "cache-and-network",
    });

    // ====================== varibales ========================
    const list_channel_code = useMemo(() => {
        try {
            if (!params?.channels) return { list_channel_code: [] }
            return { list_channel_code: params?.channels?.split(',')?.map(channel => channel) }
        } catch (error) {
            return {}
        }
    }, [params?.channels]);

    const list_store_id = useMemo(() => {
        try {
            if (!params?.stores) return { list_store_id: [] }
            return { list_store_id: params?.stores?.split(',')?.map(store => +store) }

        } catch (error) {
            return {}
        }
    }, [params?.stores]);

    const start_time = useMemo(() => {
        if (!params?.gt) return null;
        return +params?.gt
    }, [params?.gt]);

    const search_keyword = useMemo(() => {
        if (!params?.q) return null;
        return params?.q
    }, [params?.q]);

    const end_time = useMemo(() => {
        if (!params?.lt) return null;
        return +params?.lt
    }, [params?.lt]);

    const list_status = useMemo(() => {
        if (!params?.type) return [];
        if (params?.type == 'pending') {
            return [1]
        } else {
            return [2]
        }
    }, [params?.type]);

    const list_sub_status = useMemo(() => {
        if (!params?.type) return [];
        if (params?.type == 'pending') {
            return []
        } else {
            return params?.type?.split(',')
        }
    }, [params?.type]);

    const list_type = useMemo(() => {
        if (!params?.typesFilter) return [];
        return params?.typesFilter?.split(',').map(item => +item)
    }, [params?.typesFilter]);

    const list_source = useMemo(() => {
        if (!params?.currentSource) return [];
        return [+params?.currentSource]
    }, [params?.currentSource]);

    const filterType = useMemo(() => {
        const source = list_source.length > 0 ? list_source[0] : 0
        if (list_channel_code.list_channel_code.length > 0)
            return list_channel_code.list_channel_code.map(c => {
                return (OPTIONS_TYPE_MARKETING2[c] || []).filter((op => {
                    if (source == 0) return true;
                    if (c != 'shopee' && c != 'tiktok' && c != 'upbase') return true
                    return op.source == source
                }))?.map(op => ({ label: op.label, value: [op.type], channel: op.channels[0] }))
            }).flat()

        return Object.values(OPTIONS_TYPE_MARKETING2).flat().map(op => ({
            label: op.label,
            value: [op.type],
            channel: op.channels[0]
        }))
    }, [list_channel_code, list_source])

    const [currentChannels, channelsActive, currentStores, optionsStores, currentTypes] = useMemo(() => {
        const channels = dataStore?.op_connector_channels
        const stores = dataStore?.sc_stores
        const channelsActive = channels?.filter(store => ({ channelsActive: stores?.some(sa => sa?.connector_channel_code === store?.code) }));
        let _optionsChannel = channelsActive?.filter(cn => cn?.code != 'other')?.map(_channel => ({
            label: _channel?.name,
            logo: _channel?.logo_asset_url,
            value: _channel?.code
        })) || [];

        let _currentChannel = !!params?.channels ? _optionsChannel?.filter(_channel => !!_channel?.value && params?.channels?.split(',').some(_param => _param == _channel.value)) : [];

        let _optionsStores = stores
            ?.filter(_store => _currentChannel?.length == 0 || _currentChannel?.some(cn => cn?.value == _store?.connector_channel_code))
            ?.map(_store => {
                const channel = _optionsChannel?.find(cn => cn?.value == _store?.connector_channel_code);
                return {
                    label: _store?.name,
                    logo: channel?.logo,
                    value: _store?.id,
                    channel: channel?.value
                }
            })
        let _currentStores = !!params?.stores
            ? _optionsStores?.filter(_stores => !!_stores?.value && params?.stores?.split(',').some(_param => _param == _stores.value))
            : [];
        let _currentTypes = !!params?.typesFilter ? filterType?.filter(type => {
            const listParamsType = params?.typesFilter?.split(',')?.map(item => +item)
            return listParamsType?.includes(type?.value?.[0])
        }) : [];

        return [_currentChannel, _optionsChannel, _currentStores, _optionsStores, _currentTypes];
    }, [dataStore, params.stores, params.channels, params.typesFilter, filterType]);

    let whereCondition = useMemo(() => {
        return {
            ...list_channel_code,
            ...list_store_id,
            list_status,
            list_sub_status,
            start_time,
            end_time,
            search_keyword,
            list_type,
            ...(list_source.length == 0 ? {} : { list_source: list_source })
        }
    }, [list_channel_code, list_store_id, start_time, end_time, search_keyword, list_status, list_sub_status, list_type, list_source]);

    const page = useMemo(() => {
        try {
            let _page = Number(params.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1;
        }
    }, [params.page]);

    const limit = useMemo(() => {
        try {
            let _value = Number(params.limit)
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value)
            } else {
                return 25
            }
        } catch (error) {
            return 25
        }
    }, [params.limit]);

    const tabs = TABS_CAMPAIGN.map(tab => ({
        label: tab.title,
        value: tab.type,
        isActive: () => tab.type == (params?.typeCampaign || 'single'),
        onClick: () => {
            history.push(`/marketing/sale-list?${queryString.stringify({ page: 1, typeCampaign: tab.type })}`)
        }
    }));

    return (
        <>
            <Helmet titleTemplate={'UpS - ' + formatMessage({ defaultMessage: "Chương trình khuyến mãi" })} defaultTitle={'UpS - ' + formatMessage({ defaultMessage: "Chương trình khuyến mãi" })}>
                <meta name="description" content={'UpS - ' + formatMessage({ defaultMessage: "Chương trình khuyến mãi" })} />
            </Helmet>
            <Alert
                type="info"
                isNoBorder
                message={formatMessage({ defaultMessage: 'Vui lòng sử dụng tiện ích UpS Extension để đồng bộ chương trình khuyến mãi trên kênh người bán' })}
            />
            <div style={{ flex: 1 }} className="tw-my-4" >
                <Tab tabs={tabs} size="large" />
            </div>
            <div>
                <Filter
                    valueRangeTime={valueRangeTime}
                    setValueRangeTime={setValueRangeTime}
                    whereCondition={whereCondition}
                    dataFilterStoreChannel={{ currentChannels, channelsActive, currentStores, optionsStores, loadingStore, currentTypes, filterType, currentSource: list_source.length > 0 ? list_source[0] : null }}
                />
                {(params?.typeCampaign == 'single' || !params?.typeCampaign) &&
                    <Table
                        limit={limit}
                        page={page}
                        whereCondition={whereCondition}
                        variables={{
                            page,
                            per_page: limit,
                            search: whereCondition,
                            order_by: 'updated_at',
                            order_by_type: 'desc'
                        }}
                        setDataResultsApprove={setDataResults}
                    />}
                {params?.typeCampaign == 'template' &&
                    <CampaignTemplateTable
                        limit={limit}
                        page={page}
                        whereCondition={whereCondition}
                        dataStore={dataStore?.sc_stores}
                        dataChannel={dataStore?.op_connector_channels}
                        setDataResults={setDataResults}
                    />}
            </div>
            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: 'smooth'
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '}></SVG>
                </span>
            </div>
            <ModalResultAction dataResults={dataResults} onHide={() => { setDataResults(null) }} type={'approve'} />
        </>
    )
});

export const actionKeys = {
    "marketing_list_view": {
        router: '/marketing/sale-list',
        actions: ["sc_stores", "mktListCampaign", "mktCampaignAggregate", "op_connector_channels",
            "mktFindCampaign", "scGetProductVariantByIds", "scGetProductVariants", "mktLoadCampaign"
        ],
        name: 'Danh sách chương trình khuyến mại',
        group_code: 'marketing_campaign',
        group_name: 'Chương trình khuyến mãi',
        cate_code: 'marketing_service',
        cate_name: 'E - Marketing'
    },
    "marketing_list_update": {
        router: '/marketing/sale-list',
        actions: [
            "mktDeleteCampaign",
            "mktListCampaign",
            "mktCampaignAggregate",
            "mktEndCampaign",
            'mktFindCampaign',
            "mktRetryCampaignItem",
            "mktSaveCampaign",
            "scGetProductVariantByIds"
        ],
        name: 'Thao tác chương trình',
        group_code: 'marketing_campaign',
        group_name: 'Chương trình khuyến mãi',
        cate_code: 'marketing_service',
        cate_name: 'E - Marketing'
    },
    "marketing_list_approved": {
        router: '/marketing/sale-list',
        actions: ["mktApprovedCampaign", "mktListCampaign", "mktCampaignAggregate", "mktSaveCampaign"],
        name: 'Duyệt chương trình',
        group_code: 'marketing_campaign',
        group_name: 'Chương trình khuyến mãi',
        cate_code: 'marketing_service',
        cate_name: 'E - Marketing'
    }
};
