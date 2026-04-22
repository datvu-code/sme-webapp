import queryString from "querystring";
import React, { useEffect, useMemo, useState } from 'react';
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { useMutation, useQuery, useApolloClient } from '@apollo/client';
import mutate_mktCheckMinVariantPrice from '../../../../graphql/mutate_mktCheckMinVariantPrice';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { useToasts } from 'react-toast-notifications';
import query_mktGetTrackingCampaignJob from '../../../../graphql/query_mktGetTrackingCampaignJob';
import query_mktFindTrackingCampaignJob from '../../../../graphql/query_mktFindTrackingCampaignJob';
import { Spinner } from 'react-bootstrap';
import { Input, ReSelectStandalone, Button } from '../../../../ui/common';
import useTrackingGA4 from '../../../../hooks/useTrackingGA4';

const WarningPriceFilter = ({ dataStoreAndChannel, loadingStoreAndChannel, setLoading }) => {
    const history = useHistory();
    const location = useLocation();
    const { formatMessage } = useIntl();
    const { addToast } = useToasts()
    const { trackClick, trackComplete } = useTrackingGA4('warning_price_list');
    const params = queryString.parse(location.search.slice(1, 100000));
    const [idTrackingJob, setIdTrackingJob] = useState(null);

    const { data: dataGetTrackingJob, loading: loadingGetTrackingJob, refetch: refetchGetTrackingJob } = useQuery(query_mktGetTrackingCampaignJob, {
        variables: {
            type: 1
        },
    });

    const { data: dataFindTrackingJob, loading: loadingFindTrackingJob, refetch: refetchFindTrackingJob } = useQuery(query_mktFindTrackingCampaignJob, {
        variables: {
            id: idTrackingJob
        },
        skip: !idTrackingJob,
    });

    const client = useApolloClient();

    useEffect(() => {
        if (dataGetTrackingJob?.mktGetTrackingCampaignJob?.length > 0) {
            setIdTrackingJob(dataGetTrackingJob?.mktGetTrackingCampaignJob?.find(element => (element.type == 1))?.id);

        }
    }, [dataGetTrackingJob, refetchGetTrackingJob]);

    useEffect(() => {
        if (dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load != dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load_processed) {
            const callAPI = async () => {
                refetchFindTrackingJob();
                client.refetchQueries({
                    include: ['mktListWarningVariant', 'mktListAllWarningVariantPrice']
                });
            }
            const interval = setInterval(callAPI, 1000);
            return () => clearInterval(interval);
        };

    }, [idTrackingJob, dataFindTrackingJob]);

    const [onCheckMinVariantPrice] = useMutation(mutate_mktCheckMinVariantPrice, {
        onCompleted: (data) => {
            setLoading(false);
            refetchGetTrackingJob()
            const success = data?.mktCheckMinVariantPrice?.success != 0;
            const apiMessage = data?.mktCheckMinVariantPrice?.message || null;
            if (success) {
                trackComplete({
                    action: 'Cập nhật giá cuối',
                    status: 'success',
                    error_message: null,
                });
                addToast(apiMessage || formatMessage({ defaultMessage: "Cập nhật giá cuối thành công" }), { appearance: "success" })
            } else {
                trackComplete({
                    action: 'Cập nhật giá cuối',
                    status: 'error',
                    error_message: apiMessage,
                });
                addToast(apiMessage || formatMessage({ defaultMessage: "Cập nhật giá cuối thất bại" }), { appearance: "error" })
            }
        },
        onError: (e) => {
            setLoading(false)
            trackComplete({
                action: 'Cập nhật giá cuối',
                status: 'error',
                error_message: e?.message || null,
            });
            addToast(formatMessage({ defaultMessage: "Cập nhật giá cuối thất bại." }), { appearance: "error" })
        },
        awaitRefetchQueries: true,
        refetchQueries: ['mktListWarningVariant']
    })

    const currentChannels = useMemo(() => {
        return (params?.channel || "")?.split(",").filter(item => item);
    }, [params?.channel])

    const [current, options] = useMemo(() => {
        let _options = dataStoreAndChannel?.sc_stores?.filter(_store => !currentChannels.length || currentChannels.includes(_store.connector_channel_code))
            .map(_store => {
                let _channel = dataStoreAndChannel?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
            }) || [];
        let _current = _options.filter(_store => params?.store?.split(",").includes(_store.value + ""))

        return [_current, _options]
    }, [dataStoreAndChannel, params?.store, currentChannels]);

    const [searchInput, setSearchInput] = useState(params.name || '');
    useEffect(() => {
        setSearchInput(params.name || '');
    }, [params.name]);

    const handleSearchBlur = () => {
        history.push(`${location.pathname}?${queryString.stringify({
            ...params,
            page: 1,
            name: searchInput?.trim() || undefined
        })}`);
    };
    const handleSearchKeyDown = (e) => {
        if (e.key === 'Enter') {
            history.push(`${location.pathname}?${queryString.stringify({
                ...params,
                page: 1,
                name: searchInput?.trim() || undefined
            })}`);
        }
    };

    return (
        <div>
            <div className="tw-flex tw-flex-wrap tw-items-end tw-gap-4">
                <div className="tw-flex-1 tw-min-w-[200px]" style={{ maxWidth: 320 }}>
                    <Input
                        placeholder={formatMessage({ defaultMessage: "Tìm kiếm theo tên/SKU" })}
                        value={searchInput}
                        leftIcon={<i className="flaticon2-search-1 icon-md" />}
                        onChangeValue={setSearchInput}
                        onBlurChange={handleSearchBlur}
                        onKeyDown={handleSearchKeyDown}
                    />
                </div>
                <div className="tw-flex-1 tw-min-w-[200px]" style={{ maxWidth: 360 }}>
                    <ReSelectStandalone
                        placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                        options={options}
                        value={current || null}
                        isMulti
                        isClearable
                        isLoading={loadingStoreAndChannel}
                        onChange={(value) => {
                            history.push(`${location.pathname}?${queryString.stringify({
                                ...params,
                                page: 1,
                                store: value?.length > 0 ? value?.map(item => item.value)?.join(',') : undefined
                            })}`.replaceAll("%2C", ","));
                        }}
                        formatOptionLabel={(option) => (
                            <div className="d-flex align-items-center">
                                {!!option?.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 8 }} />}
                                <span>{option?.label}</span>
                            </div>
                        )}
                        hideBottom
                    />
                </div>
                <AuthorizationWrapper keys={['warning_price_update_final_price']}>
                    <Button
                        variant="primary"
                        disabled={dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load != dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load_processed}
                        onClick={() => {
                            trackClick({
                                action: 'Cập nhật giá cuối',
                            });
                            setLoading(true);
                            onCheckMinVariantPrice();
                        }}
                    >
                        {dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load != dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load_processed && (
                            <span className="tw-inline-flex tw-items-center tw-gap-2">
                                <span className="tw-font-medium">
                                    {(dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load_processed / dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load * 100)?.toFixed()} / 100%
                                </span>
                                <Spinner animation="border" size="sm" />
                            </span>
                        )}
                        {dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load == dataFindTrackingJob?.mktFindTrackingCampaignJob?.total_job_load_processed && formatMessage({ defaultMessage: 'Cập nhật giá cuối' })}
                    </Button>
                </AuthorizationWrapper>
            </div>
        </div>
    )
}

export default WarningPriceFilter