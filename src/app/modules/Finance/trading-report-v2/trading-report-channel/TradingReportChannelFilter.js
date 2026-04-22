import React, { Fragment, memo, useCallback, useMemo, useState, useEffect } from 'react';
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import { useIntl } from "react-intl";
import { useMutation, useQuery } from '@apollo/client';
import makeAnimated from 'react-select/animated';
import { STATUS_ORDER } from '../TradingReportHelper';
import _ from 'lodash';
import dayjs from 'dayjs';
import mutate_cfExportFinanceReportByChannel from "../../../../../graphql/mutate_cfExportFinanceReportByChannel"
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import { useToasts } from 'react-toast-notifications';
import { saveAs } from 'file-saver';
import DatePicker from 'rsuite/DatePicker'
import { TIME_PIVOT_OPTION } from '../TradingReportHelper';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import Card from '@/ui/common/Card';
import { ReSelectStandalone, Button, Checkbox } from "@/ui/common"
import { RadioGroupStandalone } from "@/ui/common/RadioGroup";
import useTrackingGA4 from '../../../../../hooks/useTrackingGA4';

const animatedComponents = makeAnimated();

const TradingReportChannelFilter = ({ variables, currentChannel, channelsActive, loadingChannels, hideZeroRows, setHideZeroRows }) => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const { trackExport } = useTrackingGA4('finance_trading_report_v2');
    const params = queryString.parse(location.search.slice(1, 100000));


    const [currentDateTime, setCurrentDateTime] = useState(new Date());
    const [cfExportFinanceReportByChannel, { loading: loadingCfExportFinanceReportByChannel }] = useMutation(mutate_cfExportFinanceReportByChannel);
    const selectedChannelForTracking = useMemo(() => {
        if(Array.isArray(currentChannel) && currentChannel.length > 0) {
        const channelNames = currentChannel
            .map((channel) => channel?.label)
            .filter(Boolean)
            .join(",");
        const channelIds = currentChannel
            .map((channel) => channel?.value)
            .filter((value) => value !== undefined && value !== null)
            .join(",");
        return {
            channelName: channelNames || null,
            channelId: channelIds || null,
        };
    }
    return {
        channelName: null,
        channelId: null,
    };
    }, [currentChannel]);
    const disabledFutureDate = useCallback((date) => {
        const unixDate = dayjs(date).unix();
        const today = dayjs().endOf('month').unix();

        return unixDate >= today;
    }, []);

    const onExportFinanceReport = useCallback(async () => {
        try {
            const { data } = await cfExportFinanceReportByChannel({
                variables
            });

            const isSuccess = !!data?.cfExportFinanceReportByChannel?.success;
            const apiMessage = data?.cfExportFinanceReportByChannel?.message || null;

            if (isSuccess) {
                const monthYearFormat = dayjs(currentDateTime).format('MMYYYY')
                const nameFileExport = `BCKDtheosan_${monthYearFormat}.xlsx`;                saveAs(data?.cfExportFinanceReportByChannel?.link, nameFileExport)
                trackExport({
                    action: 'Xuất file',
                    status: 'success',
                    error_message: null,
                    channel_name: selectedChannelForTracking.channelName,
                    channel_id: selectedChannelForTracking.channelId,
                });
                addToast(formatMessage({ defaultMessage: 'Xuất file thành công' }), {
                    appearance: "success",
                });
            } else {
                trackExport({
                    action: 'Xuất file',
                    status: 'error',
                    error_message: apiMessage,
                    channel_name: selectedChannelForTracking.channelName,
                    channel_id: selectedChannelForTracking.channelId,
                });
                addToast(formatMessage({ defaultMessage: 'Xuất file thất bại' }), {
                    appearance: "error",
                });
            }
        } catch (err) {
            trackExport({
                action: 'Xuất file',
                status: 'error',
                error_message: err?.message || null,
                channel_name: selectedChannelForTracking.channelName,
                channel_id: selectedChannelForTracking.channelId,
            });
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' }), {
                appearance: "error",
            });
        }
    }, [variables, currentDateTime])

    useEffect(() => {
        if (params?.time) {
            setCurrentDateTime(new Date(params.time * 1000));
        }
    }, [params?.time]);

    return (
        <>
        <LoadingDialog show={loadingCfExportFinanceReportByChannel} />
        <Card>
            <div className="d-flex align-items-center">
                <RadioGroupStandalone
                    label={formatMessage({ defaultMessage: 'Mốc thời gian tổng hợp' })}
                    name="report_type"
                    value={Number(params?.report_type ?? 1)}
                    options={TIME_PIVOT_OPTION}
                    className="d-flex align-items-center mb-0"
                    itemClassname="ml-4"
                    isCustom
                    onChange={(value) => {
                        history.push(
                            `${location.pathname}?${queryString.stringify({
                                ...params,
                                report_type: value,
                            })}`
                        );
                    }}
                />
                {/* <div className="col-2">
                    <span>{formatMessage({ defaultMessage: 'Mốc thời gian tổng hợp' })}</span>
                </div>
                <div className="col-10 d-flex">
                    {
                        TIME_PIVOT_OPTION?.map(item => {
                            const isChecked = params?.report_type ? item?.value == params?.report_type : item?.value == 1
                            return (
                                <label key={`item--${item?.value}`} className="radio ml-4" style={{ cursor: "pointer" }}>
                                    <input
                                        type="radio"
                                        checked={isChecked}
                                        onChange={(e) => {
                                            history.push(`${location.pathname}?${queryString.stringify({...params, report_type: item.value})}`)
                                        }}
                                    />
                                    <span></span>
                                    &ensp;{item?.label}
                                </label>
                            )
                        })}
                </div> */}
            </div>
            <div className='tw-mt-2 row align-items-center'>
                <div className='col-3' style={{ zIndex: 9 }}>
                    <div className='d-flex align-items-center'>
                        <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Sàn' })}</span>
                        <ReSelectStandalone
                            options={channelsActive}
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            className="select-report-custom"
                            isClearable
                            isMulti
                            value={currentChannel}
                            isLoading={loadingChannels}
                            onChange={values => {
                                const channelsPush = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;

                                history.push(`/finance/trading-report-v2?${queryString.stringify({
                                    ...params,
                                    channels: channelsPush
                                })}`.replaceAll('%2C', '\,'))
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div className="d-flex align-items-center">
                                    {!!option?.logo && <img src={option?.logo} alt="" style={{ width: 15, height: 15, marginRight: 8 }} />}
                                    {option?.label}
                                </div>
                            }}
                            hideBottom
                        />
                    </div>
                </div>
                <div className='col-4'>
                    <div className='row d-flex align-items-center'>
                        <div className='col-4 pr-0'>
                            <span className='mr-4' style={{ float: 'right' }}>
                                {formatMessage({ defaultMessage: 'Thời gian' })}
                            </span>
                        </div>
                        <div className="col-8 pl-0">
                            <DatePicker
                                value={currentDateTime}
                                className="date-select-options"
                                format="MM/yyyy"
                                placeholder={'MM/YYYY'}
                                onChange={(values) => {
                                    setCurrentDateTime(values);
                                    if (!!values) {
                                        history.push(
                                            `${location.pathname}?${queryString.stringify({
                                                ...params,
                                                page: 1,
                                                time: dayjs(values).unix()
                                            })}`
                                        );
                                        console.log(values)
                                    } else {
                                        history.push(`${location.pathname}?${queryString.stringify(_.omit({ ...params }, ["time"]))}`);
                                    }
                                }}
                                disabledDate={disabledFutureDate}
                                style={{ width: "100%", scrollbarGutter: 'stable' }}
                            />
                        </div>
                    </div>
                </div>
                <div className='col-5'>
                    <div className='row d-flex align-items-center'>
                        <div className='col-4 pr-0'>
                            <span className='mr-4' style={{ float: 'right' }}>
                                {formatMessage({ defaultMessage: 'Trạng thái đơn' })}
                            </span>
                        </div>
                        <div className="col-8 pl-0" style={{ zIndex: 90 }}>
                            <ReSelectStandalone
                                placeholder={formatMessage({ defaultMessage: "Hoàn thành" })}
                                isClearable
                                value={STATUS_ORDER.find(_option => (params?.type_time || 'completed') == _option?.value) || []}
                                onChange={values => {
                                    history.push(`/finance/trading-report-v2?${queryString.stringify({
                                        ...params,
                                        type_time: values?.value
                                    })}`)
                                }}
                            formatOptionLabel={(option) => <div>{option?.label}</div>}
                                options={STATUS_ORDER}
                            />
                        </div>
                    </div>
                </div>
            </div>
            </Card>
            <Card
                className='tw-mt-4'
				isCardInline
            >
                <div className="tw-flex tw-items-center tw-justify-between">
                    <Checkbox
                        isSelected={hideZeroRows}
                        onChange={(e) => setHideZeroRows(e.target.checked)}
                        title={formatMessage({ defaultMessage: "Ẩn các dòng có giá trị dữ liệu bằng 0" })}
                    />
                    <div className="tw-flex tw-items-center tw-gap-2">
                        <span className='tw-font-semibold'>{formatMessage({ defaultMessage: "Đơn vị: VNĐ" })}</span>
                        <AuthorizationWrapper keys={["finance_trading_report_export"]}>
                            <Button
                                variant="secondary"
                                onClick={onExportFinanceReport}
                            >
                                {formatMessage({ defaultMessage: 'Xuất file' })}
                            </Button>
                        </AuthorizationWrapper>
                    </div>
                </div>
            </Card>
        </>
    )
};

export default memo(TradingReportChannelFilter);