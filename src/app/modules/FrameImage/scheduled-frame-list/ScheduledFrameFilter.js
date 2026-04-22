import React, { useMemo, useEffect, Fragment, memo } from 'react';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring';
import { map } from 'lodash';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { ReSelectStandalone } from '../../../../ui/common/Select';
import { Input, Button, DropdownWrapper } from '../../../../ui/common';
import useTrackingGA4 from '../../../../hooks/useTrackingGA4';

const ScheduledFrameFilter = ({
    loadingStores,
    optionsStore,
    ids,
    onFinishScheduledFrame,
    onDeleteScheduledFrame,
    onRetryScheduledFrame,
    variant = 'full', // 'full' | 'filterOnly' | 'actionOnly'
}) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { trackClick } = useTrackingGA4('scheduled_frame');

    const currentStore = useMemo(() => {
        let _current = !!params?.store_id
            ? optionsStore?.filter(
                _store => !!_store?.value && params?.store_id?.split(',').some(_param => Number(_param) == _store.value)
            )
            : undefined;

        return _current
    }, [params?.store_id, optionsStore]);

    const [searchQuery, setSearchQuery] = React.useState(params?.q || '');
    useEffect(() => {
        setSearchQuery(params?.q || '');
    }, [params?.q]);

    const pushSearch = (q) => {
        history.push(`/frame-image/scheduled-frame?${queryString.stringify({
            ...params,
            q,
            page: 1
        })}`.replaceAll('%2C', ','));
    };

    return (
        <Fragment>
            {variant !== 'actionOnly' && (
                <div className='row'>
                    <div className='col-5'>
                        <ReSelectStandalone
                            options={optionsStore}
                            placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                            isMulti
                            isClearable
                            isLoading={loadingStores}
                            value={currentStore}
                            onChange={(values) => {
                                const storesPush = values?.length > 0
                                    ? map(values, 'value')?.join(',')
                                    : undefined;
                                history.push(`/frame-image/scheduled-frame?${queryString.stringify({
                                    ...params,
                                    store_id: storesPush,
                                    page: 1
                                })}`.replaceAll('%2C', ','));
                            }}
                            formatOptionLabel={(option) => (
                                <div className="d-flex align-items-center">
                                    {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 8 }} />}
                                    <span>{option.label}</span>
                                </div>
                            )}
                        />
                    </div>
                    <div className='col-7'>
                        <div className="tw-flex tw-items-center tw-gap-2">
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={formatMessage({ defaultMessage: 'Tìm kiếm tên lịch' })}
                                onBlur={() => pushSearch(searchQuery)}
                                onKeyDown={(e) => {
                                    if (e.keyCode === 13) {
                                        e.preventDefault();
                                        pushSearch(searchQuery);
                                    }
                                }}
                                leftIcon={<i className="flaticon2-search-1 icon-md" />}
                            />
                        </div>
                    </div>
                </div>
            )}

            {variant !== 'filterOnly' && !!params?.status && (
            <div className={`${variant === 'actionOnly' ? '' : 'mt-4'} d-flex align-items-center justify-content-between`}>
                <div className="d-flex align-items-center">
                    <div className="mr-4 tw-text-body tw-font-normal" style={{ fontSize: 14 }}>
                        <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn" })} </span>
                        <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                          {ids?.length ?? 0}
                        </span>
                    </div>
                    {params?.status == 2 && (
                        <Button
                            variant="secondary"
                            disabled={ids?.length == 0}
                            className="ml-4"
                            style={{ minWidth: 120 }}
                            onClick={() => onFinishScheduledFrame(params?.status)}
                        >
                            {formatMessage({ defaultMessage: "Kết thúc" })}
                        </Button>
                    )}
                    {params?.status == 3 && (
                        <Button
                            variant="secondary"
                            disabled={ids?.length == 0}
                            className="ml-4"
                            style={{ minWidth: 120 }}
                            onClick={() => onDeleteScheduledFrame(params?.status)}
                        >
                            {formatMessage({ defaultMessage: "Xóa lịch" })}
                        </Button>
                    )}
                    {params?.status == 4 && (
                        <Button
                            variant="secondary"
                            disabled={ids?.length == 0}
                            className="ml-4"
                            style={{ minWidth: 120 }}
                            onClick={onRetryScheduledFrame}
                        >
                            {formatMessage({ defaultMessage: "Thử lại" })}
                        </Button>
                    )}
                    {params?.status == 1 && (
                        <DropdownWrapper
                            variant="secondary"
                            toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                            toggleProps={{ disabled: ids?.length == 0 }}
                            className="ml-4"
                            options={[
                                { label: formatMessage({ defaultMessage: "Kết thúc" }), onClick: () => onFinishScheduledFrame(params?.status) },
                                { label: formatMessage({ defaultMessage: "Xóa lịch" }), onClick: () => onDeleteScheduledFrame(params?.status) },
                            ]}
                        />
                    )}
                </div>

                {variant === 'full' && (
                <AuthorizationWrapper keys={['frame_schedule_action']}>
                    <Button
                        variant="primary"
                        leftIcon={
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z" />
                                <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" />
                            </svg>
                        }
                        onClick={(e) => {
                            e.preventDefault();
                            trackClick({
                                action: 'Lập lịch',
                                entry_point: "scheduled_frame_page"
                            });
                            history.push('/frame-image/scheduled-frame-create');
                        }}
                    >
                        {formatMessage({ defaultMessage: "Lập lịch" })}
                    </Button>
                </AuthorizationWrapper>
                )}
            </div>
            )}
        </Fragment>
    )
};

export default memo(ScheduledFrameFilter);