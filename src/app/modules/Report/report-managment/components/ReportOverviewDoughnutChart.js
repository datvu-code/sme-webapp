import React, { memo, useState, useCallback, useMemo } from 'react';
import {
    Card,
    CardBody
} from "../../../../../_metronic/_partials/controls";
import _ from 'lodash';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Pie } from 'react-chartjs-2';
import { useQuery } from "@apollo/client";
import queryString from 'querystring';
import { useLocation, useHistory } from "react-router-dom";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { abbrNum, formatNumberToCurrency } from '../../../../../utils';
import randomColor from 'randomcolor';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { useIntl, FormattedMessage } from 'react-intl';
import { useReportManagementUIContext } from '../ReportManagementContext';
import dayjs from 'dayjs';
import query_vrChartPlanReport from '../../../../../graphql/query_vrChartPlanReport';

ChartJS.register(ArcElement, Tooltip, Legend);
ChartJS.register(ChartDataLabels);

const currentYear = dayjs().year();
const currentMonth = dayjs().month();

const [COLOR_SHOPEE, COLOR_LAZADA, COLOR_TIKTOK, COLOR_OTHER, COLOR_HARAVAN, COLOR_UPBASE, COLOR_TIKI] = [
    ['#FE5629', '#FF7F00', '#FF4500', '#FF8C00', '#EE7600', '#CD6600', '#FFA500', '#EE9A00', '#FF7F50',],
    ['#0a62f3', '#00008B', '#4169E1', '#4876FF', '#436EEE', '#3A5FCD', '#27408B', '#0000FF', '#0000FF', '#000080'],
    ['#323232', '#565656', '#7D7D7D', '#a7a7a7', '#d2d2d2'],
    ['#316424','#4a8a33', '#62b049', '#83c76e', '#a2d98a', '#c1ecaa'],
    ['#d6fcfe', '#b4f9fb', '#92f7fd', '#6dd4d9', '#4ab2b6'],
    ['#f7c499', '#e38d3e', '#cb5905', '#a14804', '#772f02'],
    ['#ffd630', '#caa700', '#967a00', '#665000', '#412800']
]

export default memo(() => {
    const { formatMessage } = useIntl();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const {dataStore, loadingStore, dataMonthYear, loadingDataMonthYear} = useReportManagementUIContext()

    const year = useMemo(() => {
        if(params?.year) {
            return +params?.year
        }
        return currentYear
    }, [params?.year, currentYear])

    const month = useMemo(() => {
        if(params?.month) {
            return +params?.month
        }
        return currentMonth + 1
    }, [params?.month, currentMonth])

    const fact_plan_report_id = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            return dataMonthYear?.dimReportDateOption?.options?.find(item => item?.year == year && item?.month == month)?.id
        }
        return null
    }, [dataMonthYear, loadingDataMonthYear, year, month])

    const list_store_id = useMemo(() => {
        if(params?.stores) {
            return params?.stores?.split(',')?.map(id => +id)
        }
        return dataStore?.sc_stores?.map(st => +st?.id)
    }, [params?.stores, dataStore]);

    const report_type = useMemo(() => {
        if(+params?.type == 2) {
            return 'month'
        }
        return 'week'
    }, [params?.type])

    const { data: dataReport, loading: loadingReportBars } = useQuery(query_vrChartPlanReport, {
        variables: {
            list_store_id,
            chart_type: 'donut',
            report_type,
            fact_plan_report_id
        },
        skip: !list_store_id || !fact_plan_report_id,
        fetchPolicy: 'cache-and-network'
    });    

    console.log(dataReport)

    const dataReportBars = {report_bars : [
        {
            "data": dataReport?.vrChartPlanReport?.rows?.map(row => ({
                label: row?.store_id,
                value: row?.nmv || 0
            })),
            "title": "Doanh thu thuần (NMV)"
        },
        {
            "data": dataReport?.vrChartPlanReport?.rows?.map(row => ({
                label: row?.store_id,
                value: row?.total_cost || 0
            })),
            "title": "Tổng chi phí thúc đẩy"
        },
        {
            "data": dataReport?.vrChartPlanReport?.rows?.map(row => ({
                label: row?.store_id,
                value: row?.net_order || 0
            })),
            "title": "Đơn hàng hiệu quả"
        }
    ]}

    const currentOptions = useMemo(
        () => {
        let options = [];
        let storeIds = params?.stores?.length > 0 ? params?.stores?.split(',') : [];

        options = dataStore?.sc_stores
            ?.filter(_store => {
                if (storeIds?.length > 0) {
                    return storeIds?.some(_storeId => Number(_storeId) == _store?.id)
                }
                return true;
            })
            ?.map((_store, index) => {
                let { logo_asset_url } = _.find(dataStore?.op_connector_channels, { code: _store.connector_channel_code }) || ''
                let colorStore = '';
                switch (_store.connector_channel_code) {
                    case 'shopee':
                        colorStore = COLOR_SHOPEE[index] || COLOR_SHOPEE[0];
                        break;
                    case 'lazada':
                        colorStore = COLOR_LAZADA[index] || COLOR_LAZADA[0];
                        break;
                    case 'tiktok':
                        colorStore = COLOR_TIKTOK[index] || COLOR_TIKTOK[0];
                        break;
                    case 'other':
                        colorStore = COLOR_OTHER[index] || COLOR_OTHER[0];
                        break;
                    case 'haravan':
                        colorStore = COLOR_HARAVAN[index] || COLOR_HARAVAN[0];
                        break;
                    case 'upbase':
                        colorStore = COLOR_UPBASE[index] || COLOR_UPBASE[0];
                        break;
                    case 'tiki':
                        colorStore = COLOR_TIKI[index] || COLOR_TIKI[0];
                        break;
                    default:
                        colorStore = randomColor({ luminosity: 'light', count: 100 })[index]
                }

                return {
                    name: _store?.name,
                    channel: _store.connector_channel_code,
                    code: _store?.id,
                    logo: logo_asset_url,
                    color: colorStore
                }
            }) || [];

            return options;
        }, [dataStore, params?.stores]
    );

    return (
        <Card>
            <CardBody>
                <div className='mt-8 d-flex align-items-center justify-content-center' style={{ gap: 30 }}>
                    {currentOptions?.map(_option => (
                        <div className='d-flex align-items-center mb-1'>
                            <span
                                className='mr-2'
                                style={{ backgroundColor: _option?.color, minWidth: 10, height: 10, borderRadius: '50%' }}
                            />
                            {!!_option.logo && <img src={_option.logo} style={{ width: 12, height: 12, marginRight: 2 }} />}
                            <span title={_option.name} className="text-truncate-report" style={{ width: '100%' }}>
                                {_option.name}
                            </span>
                        </div>
                    ))}
                </div>
                <div className='mt-8 row d-flex' style={{ minHeight: 200 }}>
                    {loadingReportBars && (
                        <div className='text-center w-100 mt-6 mb-15' style={{ position: 'absolute' }} >
                            <span className="ml-3 spinner spinner-primary"></span>
                        </div>
                    )}
                    {!loadingReportBars && dataReportBars?.report_bars?.map(_item => {
                        let isEmptyData = _item?.data?.every(ii => !ii.value);
                        let mappedValue = currentOptions?.map(
                            _option => {
                                let findedValue = _.find(_item?.data || [], {
                                    label: Number(_option?.code)
                                });

                                if (findedValue) {
                                    let { value } = findedValue;

                                    return { ..._option, value }
                                }

                                return { ..._option, value: 0 }
                            }
                        );

                        if (isEmptyData) {
                            return (
                                <div className='col-4 d-flex  align-items-center justify-content-center'>
                                    <div className='d-flex flex-column align-items-center justify-content-center mt-10 mb-25'>
                                        <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                        <span className='mt-4'>{formatMessage({ defaultMessage: "Chưa có thông tin tỷ lệ" })} <span style={{ textTransform: 'lowercase' }}>{_item?.title}</span></span>
                                    </div>
                                </div>
                            )
                        }

                        return (
                            <div className='col-4'>
                                <Doughnut
                                    style={{ maxHeight: 350 }}
                                    data={{
                                        labels: mappedValue?.map(_value => _value.name),
                                        datasets: [
                                            {
                                                label: mappedValue?.map(_value => _value.name),
                                                data: mappedValue?.map(_value => _value.value),
                                                backgroundColor: mappedValue?.map(_value => _value.color),
                                                borderColor: mappedValue?.map(_value => _value.color),
                                                borderWidth: 1,
                                            },
                                        ],
                                    }}
                                    plugins={[
                                        {
                                            id: 'textCenter',
                                            beforeDatasetDraw(chart, args, pluginOptions) {
                                                const { ctx, data } = chart;
                                                const sumArrays = data?.datasets?.[0]?.data
                                                ctx.save();
                                                ctx.fillStyle = "#000000";
                                                ctx.font = "bolder 24px san-serif";
                                                ctx.textAlign = "center";
                                                ctx.textBaseline = "middle";
                                                ctx.fillText(
                                                    abbrNum(_.sum(sumArrays)),
                                                    chart?.getDatasetMeta(0)?.data?.[0]?.x,
                                                    chart?.getDatasetMeta(0)?.data?.[0]?.y
                                                )
                                            }
                                        }
                                    ]}
                                    options={{
                                        responsive: true,
                                        plugins: {
                                            title: {
                                                display: true,
                                                text: _item?.title,
                                                color: '#000000',
                                                font: {
                                                    size: 14,                                                    
                                                },
                                                position: 'bottom',
                                            },
                                            legend: {
                                                display: false,
                                            },
                                            datalabels: {
                                                formatter: (val, context) => {
                                                    var label = context.label || '';
                                                    let total = _.reduce(context.dataset.data, (sum, n) => sum + n, 0);
                                                    let percentData = ((context.dataset.data[context.dataIndex] / total) * 100).toFixed(2);

                                                    if (Number(percentData).toFixed() > 5) {
                                                        label += `${percentData}%`;
                                                    } else {
                                                        label += '';
                                                    }
                                                    return label;
                                                },
                                                borderRadius: 25,
                                                borderWidth: 3,
                                                color: "#fff",
                                                font: {
                                                    weight: "bold"
                                                },
                                                padding: 6
                                            },
                                            tooltip: {
                                                callbacks: {
                                                    label: function (context) {
                                                        var label = context.label || '';
                                                        let total = _.reduce(context.dataset.data, (sum, n) => sum + n, 0);
                                                        let percentData = ((context.dataset.data[context.dataIndex] / total) * 100).toFixed(2);

                                                        label += `: ${formatNumberToCurrency(context.raw)} (${percentData}%)`;
                                                        return label;
                                                    }
                                                }
                                            },
                                        },
                                    }}
                                />
                            </div>
                        )
                    })}
                </div>
            </CardBody>
        </Card>
    )
});