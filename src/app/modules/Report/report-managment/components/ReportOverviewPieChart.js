import React, { memo, useState, useCallback, useMemo } from 'react';
import {
    Card,
    CardBody,
    LoadingDialog
} from "../../../../../_metronic/_partials/controls";
import DateRangePicker from 'rsuite/DateRangePicker';
import _ from 'lodash';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Pie } from 'react-chartjs-2';
import { startOfDay, endOfDay, addDays, subDays } from 'date-fns';
import { useQuery } from "@apollo/client";
import queryString from 'querystring';
import { useLocation, useHistory } from "react-router-dom";
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { useIntl, FormattedMessage } from 'react-intl';
import { useReportManagementUIContext } from '../ReportManagementContext';
import query_vrChartPlanReport from '../../../../../graphql/query_vrChartPlanReport';
import dayjs from 'dayjs';
import { formatNumberToCurrency } from '../../../../../utils';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import Chart from "react-apexcharts";
ChartJS.register(ArcElement, Tooltip, Legend);
ChartJS.register(ChartDataLabels);

const currentYear = dayjs().year();
const currentMonth = dayjs().month();



export default memo(() => {
    const { formatMessage } = useIntl();
    const history = useHistory();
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

    const {data: dataReport, loading: loadingReportBars} = useQuery(query_vrChartPlanReport, {
        variables: {
            list_store_id,
            chart_type: 'pie',
            report_type,
            fact_plan_report_id
        },
        skip: !list_store_id?.length || !fact_plan_report_id,
        fetchPolicy: 'cache-and-network'
    })

    console.log(dataReport?.vrChartPlanReport)

    const dataReportBars = useMemo(() => {
        if(!dataReport || !dataReport?.vrChartPlanReport?.avg) return []
        return {
            "report_bars": [
                {
                    "data": [
                        {
                            "label": "Doanh thu video",
                            "value": dataReport?.vrChartPlanReport?.avg?.gmv_video
                        },
                        {
                            "label": "Doanh thu livestream",
                            "value": dataReport?.vrChartPlanReport?.avg?.gmv_livestream
                        },
                        {
                            "label": "Doanh thu trang sản phẩm",
                            "value": dataReport?.vrChartPlanReport?.avg?.gmv_product_list
                        }
                    ],
                    "title": "Doanh thu"
                },
                {
                    "data": [
                        {
                            "label": "Chi phí booking video aff",
                            "value": dataReport?.vrChartPlanReport?.avg?.cost_booking_video_aff
                        },
                        {
                            "label": "Chi phí booking self channel",
                            "value": dataReport?.vrChartPlanReport?.avg?.cost_booking_video_self_channel
                        },
                        {
                            "label": "Chi phí ads",
                            "value": dataReport?.vrChartPlanReport?.avg?.cost_ads
                        },
                        {
                            "label": "Chi phí booking livestream aff",
                            "value": dataReport?.vrChartPlanReport?.avg?.cost_booking_livestream_aff
                        },
                        {
                            "label": "Chi phí livestream self channel",
                            "value": dataReport?.vrChartPlanReport?.avg?.cost_booking_livestream_self_channel
                        },
                        {
                            "label": "Chi phí tiếp thị liên kết",
                            "value": dataReport?.vrChartPlanReport?.avg?.cost_aff
                        },
                        {
                            "label": "Gói dịch vụ hiển thị",
                            "value": dataReport?.vrChartPlanReport?.avg?.cost_marketing_solution
                        },
                        {
                            "label": "Chi phí khác",
                            "value": dataReport?.vrChartPlanReport?.avg?.cost_others
                        }
                    ],
                    "title": "Cơ cấu chi phí"
                },
            ]
        }
    }, [dataReport])

    const [revenueBarOptions, costBarOptions] = useMemo(() => {
        if (!loadingReportBars && (!dataReport || !dataReport?.vrChartPlanReport?.avg || !dataReportBars || !dataReportBars?.report_bars?.length)) return [{ labels: [] }, { labels: [] }];
        
        const revenueLabels = dataReportBars?.report_bars?.[0]?.data?.map(item => item?.label) || [];
        const costLabels = dataReportBars?.report_bars?.[1]?.data?.map(item => item?.label) || [];
    
        return [{
            chart: { type: 'radialBar' },
            plotOptions: { radialBar: { dataLabels: { name: { show: false }, total: { show: true, label: 'NMV', formatter: () => `${formatNumberToCurrency(dataReport?.vrChartPlanReport?.avg?.nmv)}đ` } } } },
            tooltip: { enabled: true, y: { formatter: (value, { seriesIndex }) => `${formatNumberToCurrency(dataReportBars?.report_bars?.[0]?.data?.[seriesIndex]?.value || 0)}đ` }, x: { show: false } },
            title: { text: 'Doanh thu', align: 'center', style: { fontSize: '16px', fontWeight: 'bold', color: '#263238' } },
            labels: revenueLabels,
            colors: ['#FF6384', '#36A2EB', '#FFCE56']
        },
        {
            chart: { type: 'radialBar' },
            plotOptions: { radialBar: { dataLabels: { name: { show: false }, total: { show: true, label: 'NMV', formatter: () => `${formatNumberToCurrency(dataReport?.vrChartPlanReport?.avg?.nmv)}đ` } } } },
            tooltip: { enabled: true, y: { formatter: (value, { seriesIndex }) => `${formatNumberToCurrency(dataReportBars?.report_bars?.[1]?.data?.[seriesIndex]?.value || 0)}đ` }, x: { show: false } },
            title: { text: 'Cơ cấu chi phí', align: 'center', style: { fontSize: '16px', fontWeight: 'bold', color: '#263238' } },
            labels: costLabels,
            colors: ['#4BC0C0', '#FF6384', '#36A2EB', '#FFCE56', '#9966FF', '#FF9F40', '#AECBFA', '#90EE90', '#FFD700', '#DA70D6']
        }];
    }, [dataReportBars, dataReport, loadingReportBars]);    

    const [revenueBarSeries, costBarSeries] = useMemo(() => {
        if (!loadingReportBars && (!dataReportBars || !dataReportBars?.report_bars?.length || !dataReport?.vrChartPlanReport?.avg?.nmv || !dataReport)) return [];
        return [
            dataReportBars?.report_bars?.[0]?.data?.map(item => ((item?.value / dataReport?.vrChartPlanReport?.avg?.nmv) * 100)?.toFixed(2)) || [],
            dataReportBars?.report_bars?.[1]?.data?.map(item => ((item?.value / dataReport?.vrChartPlanReport?.avg?.nmv) * 100)?.toFixed(2)) || []
        ];
    }, [dataReportBars, dataReport, loadingReportBars]);
    
    
    let isEmptyRevenueData = revenueBarSeries?.length ? revenueBarSeries?.every(ii => !ii) : true;
    let isEmptyCostStructureData = costBarSeries?.length ? costBarSeries?.every(ii => !ii) : true;
    return (
        <Card>
            <CardBody>            
                <div className='mt-8 row d-flex justify-content-around' style={{ minHeight: 200 }}>
                    {loadingReportBars && (
                        <div className='text-center w-100 mt-6 mb-15' style={{ position: 'absolute' }} >
                            <span className="ml-3 spinner spinner-primary"></span>
                        </div>
                    )}
                    {!loadingReportBars && <>
                        {!isEmptyRevenueData ? (
                            <div className='col-6'><Chart options={revenueBarOptions || []} series={revenueBarSeries || []} type="radialBar" height={350}/></div>
                        ) : (
                            <div className='col-4 d-flex  align-items-center justify-content-center'>
                                <div className='d-flex flex-column align-items-center justify-content-center mt-10 mb-25'>
                                    <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                    <span className='mt-4'>{formatMessage({ defaultMessage: "Chưa có thông tin tỷ lệ" })} <span style={{ textTransform: 'lowercase' }}>Doanh thu</span></span>
                                </div>
                            </div>
                        )}

                        {!isEmptyCostStructureData ? <div className='col-6'><Chart options={costBarOptions || []} series={costBarSeries || []} type="radialBar" height={350}/></div>
                        : <div className='col-4 d-flex  align-items-center justify-content-center'>
                            <div className='d-flex flex-column align-items-center justify-content-center mt-10 mb-25'>
                                <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                <span className='mt-4'>{formatMessage({ defaultMessage: "Chưa có thông tin tỷ lệ" })} <span style={{ textTransform: 'lowercase' }}>Doanh thu</span></span>
                            </div>
                        </div>}
                    </>}
                        
                </div>
                {!loadingReportBars && <div className='row mt-3'>
                    <div className='col-6 d-flex align-items-center justify-content-center' style={{ gap: 30 }}>
                        {revenueBarOptions?.labels?.map((item, index) => (
                            <div className='d-flex align-items-center mb-1'>
                                <span
                                    className='mr-2'
                                    style={{ backgroundColor: revenueBarOptions?.colors[index], minWidth: 10, height: 10, borderRadius: '50%' }}
                                />
                                <span title={item}  style={{ width: '100%' }}>
                                    {item}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className='col-6 d-flex align-items-center justify-content-center' style={{ gap: 30, flexWrap: 'wrap' }}>
                        {costBarOptions?.labels?.map((item, index) => (
                            <div className='d-flex align-items-center mb-1'>
                                <span
                                    className='mr-2'
                                    style={{ backgroundColor: costBarOptions?.colors[index], minWidth: 10, height: 10, borderRadius: '50%' }}
                                />
                                <span title={item}  style={{ width: '100%' }}>
                                    {item}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>}
            </CardBody>
        </Card>
    )
});