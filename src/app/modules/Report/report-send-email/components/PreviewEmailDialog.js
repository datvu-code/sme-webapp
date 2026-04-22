import React, { Fragment, memo, useCallback, useMemo, useState } from 'react';
import 'rc-table/assets/index.css'
import clsx from 'clsx';
import { formatNumberToCurrency } from '../../../../../utils';
import { useQuery, useMutation } from '@apollo/client';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { useIntl } from 'react-intl';
import dayjs from 'dayjs';
import { useLocation, useHistory } from "react-router-dom";
import queryString from 'querystring';
import query_getFactPlanReport from '../../../../../graphql/query_getFactPlanReport';
import { useToasts } from 'react-toast-notifications';
import { Modal, ModalBody, ModalFooter } from 'react-bootstrap';
import { Bar, Chart, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip as TooltipChart,
    Legend,
} from 'chart.js';
import query_vrChartTrendingPlanReport from '../../../../../graphql/query_vrChartTrendingPlanReport';
import query_vrGetLastOperationAnalysis from '../../../../../graphql/query_vrGetLastOperationAnalysis';
import html2canvas from 'html2canvas'
import query_getFactPlanReportBySendMail from '../../../../../graphql/query_getFactPlanReportBySendMail';
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    TooltipChart,
    Legend
);

const WEEK_VALUE = 1
const MONTH_VALUE = 2

const decodeHtml = (text) => {
    if (!text) return text;
    return text
        .replace(/\r\n/g, '<br>') // Handle Windows-style newlines
        .replace(/\n/g, '<br>')    // Handle Unix-style newlines
        .replace(/\r/g, '<br>')    // Handle old Mac-style newlines
        .replace(/\t/g, '&nbsp;&nbsp;&nbsp;&nbsp;') // Handle tabs
        .replace(/ {2}/g, '&nbsp;&nbsp;'); // Handle multiple spaces
};

const PreviewEmailDialog = ({
    store, 
    fact_plan_report_id, 
    show, 
    onHide, 
    listCategory, 
    timeType, 
    currentWeek,
    chartName,
    categoryName,
    rateName,
    rowNum,
    isLocked
}) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const {addToast} = useToasts()
    const variables = useMemo(() => {
        if (timeType == MONTH_VALUE) {
            return {
                fact_plan_report_id, store_id: store
            }
        }
        return {
            fact_plan_report_id: currentWeek, 
            store_id: store
        }
    }, [fact_plan_report_id, store])

    //Query here
    const {data: dataPlan, loading: laodingDataPlan} = useQuery(query_getFactPlanReportBySendMail, {
        variables: variables,
        fetchPolicy: 'cache-and-network',
        skip: !fact_plan_report_id || !store
    })

    const lockedFields = useMemo(() => {
        if(!dataPlan?.getFactPlanReportBySendMail?.all_locked_keys) return []
        return dataPlan?.getFactPlanReportBySendMail?.all_locked_keys
    }, [dataPlan])
    const {data: dataChart, loading: loadingDataChart} = useQuery(query_vrChartTrendingPlanReport, {
        variables: {
            ...variables,
            is_locked: isLocked,
            report_type: timeType == WEEK_VALUE ? 'week' : 'month'
        },
        fetchPolicy: 'cache-and-network',
        skip: !fact_plan_report_id || !store || !timeType
    })

    const {data: dataOperationAnalysis, loading: loadingOperationAnalysis} = useQuery(query_vrGetLastOperationAnalysis, {
        variables: {
            store_id: store,
            dim_report_date_id: fact_plan_report_id,
            type: timeType == WEEK_VALUE ? 'week' : 'month'
        },
        fetchPolicy: 'cache-and-network',
        skip: !fact_plan_report_id || !store || !timeType
    })

    const dataLineChart = useMemo(
            () => {
                if(!dataChart?.vrChartTrendingPlanReport || !dataChart?.vrChartTrendingPlanReport?.rows?.length) return {labels: [], datasets: []}
                if (!dataChart || dataChart?.vrChartTrendingPlanReport?.rows?.length == 0) return {labels: [], datasets: []};
                const rows = dataChart?.vrChartTrendingPlanReport ? dataChart?.vrChartTrendingPlanReport?.rows : [];
                let labelLineChart = timeType == WEEK_VALUE 
                    ? rows?.filter(item => dayjs(item?.to_date)?.startOf('day') < dayjs()?.startOf('day'))?.map(_chart => `${_chart?.name}`) 
                    : rows?.map(_chart => _chart?.name);
                return {
                    labels: labelLineChart,
                    datasets: [
                        {
                            type: 'bar',
                            label: 'Kế hoạch NMV',
                            yAxisID: 'yCurrency',
                            data: timeType == WEEK_VALUE ? rows?.filter(item => dayjs(item?.to_date)?.startOf('day') < dayjs()?.startOf('day'))?.map(_chart => _chart.nmv_plan) : rows?.map(_chart => _chart.nmv_plan),
                            backgroundColor: 'rgba(75, 192, 192, 0.6)',
                        },
                        {
                            type: 'bar',
                            label: 'Thực hiện NMV',
                            yAxisID: 'yCurrency',
                            data: timeType == WEEK_VALUE ? rows?.filter(item => dayjs(item?.to_date)?.startOf('day') < dayjs()?.startOf('day'))?.map(_chart => _chart.nmv) : rows?.map(_chart => _chart.nmv),
                            backgroundColor: 'rgba(153, 102, 255, 0.6)',
                        },
                        {
                            type: 'bar',
                            label: 'Tốc độ tăng trưởng',
                            yAxisID: 'yPercentage',
                            data: timeType == WEEK_VALUE ? rows?.filter(item => dayjs(item?.to_date)?.startOf('day') < dayjs()?.startOf('day'))?.map(_chart => _chart.nmv_growth_rate) : rows?.map(_chart => _chart.nmv_growth_rate),
                            backgroundColor: 'rgba(255, 204, 102, 0.6)',
                        },
                        {
                            type: 'line',
                            label: 'Chi phi thúc đẩy/ NMV',
                            yAxisID: 'yPercentage',
                            data: timeType == WEEK_VALUE ? rows?.filter(item => dayjs(item?.to_date)?.startOf('day') < dayjs()?.startOf('day'))?.map(_chart => _chart.gmv_rate) : rows?.map(_chart => _chart.gmv_rate),
                            borderColor: 'rgba(255, 99, 132, 1)',
                            backgroundColor: 'rgba(255, 99, 132, 0.2)',
                            fill: false,
                        },
                    ]
                }
            }, [dataChart, dataChart?.vrChartTrendingPlanReport, timeType]
        );

    const options = {
        responsive: true,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        stacked: false,
        scales: {
          yCurrency: {
            type: 'linear',
            position: 'left',
            ticks: {
              callback: function(value) {
                return value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
              },
            },
            title: {
              display: true,
              text: 'Currency (₫)',
            },
          },
          yPercentage: {
            type: 'linear',
            position: 'right',
            ticks: {
              callback: function(value) {
                return value + '%'; // Show percentage but use actual values from the dataset
              },
            },
            title: {
              display: true,
              text: 'Percentage (%)',
            },
            grid: {
              drawOnChartArea: false, // Remove grid lines from second axis
            },
          },
        },
        plugins: {
            datalabels: {
                display: false
            },
            tooltip: {
                callbacks: {
                    label: function (tooltipItem) {
                        const value = tooltipItem.raw;
                        const label = tooltipItem.dataset.label;
                        const yAxis = tooltipItem.dataset.yAxisID;
                    
                        if (yAxis === 'yCurrency') {
                            return `${label}: ${formatNumberToCurrency(value)}đ`;
                        }
                    
                        if (yAxis === 'yPercentage') {
                            return `${label}: ${formatNumberToCurrency(value)}%`;
                        }
                        return `${label}: ${value}`;
                    }                    
                },
            },
        },
      };

      const dataTradingReportOverview = useMemo(
        () => {
            const dataTable = dataPlan?.getFactPlanReportBySendMail?.group_fields?.filter(field => field?.group_name != 'Hạng mục triển khai')?.map(field => {
                return {
                    code: field?.group_name,
                    titles: (field?.fields || [])?.map(_fd => ({
                        code: _fd?.code,
                        title: _fd?.name
                    }))
                };
            })

            return dataTable
        }, [dataPlan]
    );


    const monthData = useMemo(() => {
        if(!dataPlan?.getFactPlanReportBySendMail?.month_report?.length) return null
        const data = {
            name: dataPlan?.getFactPlanReportBySendMail?.month_report[0]?.name,
            last_updated_at : dataPlan?.getFactPlanReportBySendMail?.month_report[0]?.last_updated_at,
            dim_report_date_id: dataPlan?.getFactPlanReportBySendMail?.month_report[0]?.dim_report_date_id,
            from_date : dataPlan?.getFactPlanReportBySendMail?.month_report[0]?.from_date,
            to_date : dataPlan?.getFactPlanReportBySendMail?.month_report[0]?.to_date,
            month_fields : dataPlan?.getFactPlanReportBySendMail?.month_report?.slice(1)
        }
        return data
    }, [dataPlan])
    console.log(monthData)

    const currentTime = useMemo(() => {
        if(!dataPlan?.getFactPlanReportBySendMail?.week_report?.length) return null
        const data = {
            name: dataPlan?.getFactPlanReportBySendMail?.week_report[0]?.name,
            last_updated_at : dataPlan?.getFactPlanReportBySendMail?.week_report[0]?.last_updated_at,
            dim_report_date_id: dataPlan?.getFactPlanReportBySendMail?.week_report[0]?.dim_report_date_id,
            from_date : dataPlan?.getFactPlanReportBySendMail?.week_report[0]?.from_date,
            to_date : dataPlan?.getFactPlanReportBySendMail?.week_report[0]?.to_date,
            month_fields : dataPlan?.getFactPlanReportBySendMail?.week_report?.slice(1)
        }
        return data
    }, [dataPlan])

    const nextTime = useMemo(() => {
        if(!dataPlan?.getFactPlanReportBySendMail?.next_week_report?.length || timeType == MONTH_VALUE) return null
        const data = {
            name: dataPlan?.getFactPlanReportBySendMail?.next_week_report[0]?.name,
            last_updated_at : dataPlan?.getFactPlanReportBySendMail?.next_week_report[0]?.last_updated_at,
            dim_report_date_id: dataPlan?.getFactPlanReportBySendMail?.next_week_report[0]?.dim_report_date_id,
            from_date : dataPlan?.getFactPlanReportBySendMail?.next_week_report[0]?.from_date,
            to_date : dataPlan?.getFactPlanReportBySendMail?.next_week_report[0]?.to_date,
            month_fields : dataPlan?.getFactPlanReportBySendMail?.next_week_report?.slice(1)
        }
        return data
    }, [dataPlan])

    function applyInlineStyles(element) {
        const computedStyle = window.getComputedStyle(element);
        element.style.cssText = computedStyle.cssText; 
    }
    
    function applyInlineStylesRecursively(element) {
        applyInlineStyles(element);
        const children = element.children;
        for (let i = 0; i < children.length; i++) {
            applyInlineStylesRecursively(children[i]);
        }
    }

    function setChartBackgroundWhite(chartCanvas) {
        const ctx = chartCanvas.getContext('2d');
        ctx.save();
    
        // Set the white background
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, chartCanvas.width, chartCanvas.height);
    
        ctx.restore();
    }
    
    
    async function copyTableToClipboard() {
        try {
            const firstTable = document.getElementById('copyTable');
            const secondTable = document.getElementById('secondTable');
            if (!firstTable || !secondTable) {
                alert('Table not found!');
                return;
            }
    
            // Apply inline styles
            applyInlineStylesRecursively(firstTable);
            applyInlineStylesRecursively(secondTable);
    
            const originalFirstWidth = firstTable.offsetWidth;
            const originalSecondWidth = secondTable.offsetWidth;
    
            // Render the first table as canvas with white background
            const firstTableCanvas = await html2canvas(firstTable, {
                useCORS: true,
                backgroundColor: 'white',  // Ensure the background is white
            });
    
            // Render the second table as canvas with white background
            const secondTableCanvas = await html2canvas(secondTable, {
                useCORS: true,
                backgroundColor: 'white',  // Ensure the background is white
            });
    
            firstTable.style.width = `${originalFirstWidth}px`;
            secondTable.style.width = `${originalSecondWidth}px`;
    
            // Convert tables to images
            const firstTableImage = firstTableCanvas.toDataURL('image/png');
            const secondTableImage = secondTableCanvas.toDataURL('image/png');
    
            // Chart section
            const canvas = document.getElementById('my_chart');
            if (!canvas) {
                alert('Chart not found!');
                return;
            }
    
            setChartBackgroundWhite(canvas);
            // Convert the chart canvas to blob with white background
            const chartBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpg'));
            if (!chartBlob) {
                alert('Chart conversion to blob failed!');
                return;
            }
    
            // Convert blob to base64 URL
            const chartURL = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.readAsDataURL(chartBlob);
            });
    
            // Add styles for HTML
            const styles = `
                <style>
                    .container {
                        font-size: 12px;
                        font-family: "Times New Roman", Times, serif;
                    }
                    table {
                        width: 100%;
                        border: 1px solid #9b9b9b;
                    }
                    th, td {
                        padding: 8px;
                        text-align: left;
                        min-width: 90px;
                        overflow-wrap: break-word;
                        max-width: 90px;
                    }
                    .title {
                        font-size: 18px !important;
                        margin-top: 10px !important;
                        word-break: break-word;
                        overflow-wrap: break-word;
                        font-family: "Times New Roman", Times, serif !important;
                    }
                    .align-right {
                        text-align: right;
                    }
                    .align-center {
                        text-align: center;
                    }
                    th {
                        background-color: #f2f2f2;
                        text-align: center;
                    }
                    .styleDiv {
                        overflow-x: auto;    
                    }
                    img {
                        display: block !important;
                        width: 100% !important;
                        height: auto !important;
                    }
                </style>
            `;
    
            // Combine table, chart, and styles into a single HTML string
            const combinedHTML = `
                <div class='container'>
                    ${styles}
                    <p class='title'>1. ${chartName}</p>
                    <img src="${chartURL}" alt="Chart Image" style="background-color: white; min-width: 1100px" />
                    </br>
                    <p class='title'>2. ${categoryName}</p>
                    <img src="${firstTableImage}" alt="Table Image" style="background-color: white;" />
                    </br>
                    <p class='title'>3. ${rateName}</p>
                    <img src="${secondTableImage}" alt="Table Image" style="background-color: white;" />
                </div>
            `;
    
            // Write to clipboard
            await navigator.clipboard.write([
                new ClipboardItem({
                    'text/html': new Blob([combinedHTML], { type: 'text/html' }),
                    'text/plain': new Blob([combinedHTML], { type: 'text/plain' })
                })
            ]);
    
            addToast(formatMessage({ defaultMessage: 'Copy successful!' }), { appearance: 'success' });
        } catch (error) {
            console.error('Error copying to clipboard:', error);
            addToast(formatMessage({ defaultMessage: 'Copy failed!' }), { appearance: 'error' });
        }
    }
     
    
    const percentField = useMemo(() => {
            if(!dataPlan?.getFactPlanReportBySendMail?.field_percent) return []
            return dataPlan?.getFactPlanReportBySendMail?.field_percent
        }, [dataPlan])

    return (
        <Modal
            size="xl"
            show={!!show}
            aria-labelledby="example-modal-sizes-title-sm"
            dialogClassName="modal-show-connect-product"
            centered
            onHide={onHide}
            backdrop={true}
        >
            <ModalBody style={{fontFamily: '"Times New Roman", Times, serif'}}>
            <strong className='title'>{`1. ${chartName}`}</strong>
            {!loadingDataChart && <Bar
                id='my_chart'
                width={330}
                height={1160}
                data={dataLineChart}
                style={{ maxHeight: '300px', fontFamily: '"Times New Roman", Times, serif !important' }}
                options={options}
                />}

            <strong className='title'>{`2. ${categoryName}`}</strong>
            <div id="copyTable" style={{fontSize: 12}}>
                <style>
                    {`
                    table {
                        width: 100%;
                        border-collapse: collapse;
                    }
                    th, td {
                        border: 1px solid #000;
                        padding: 8px;
                        text-align: left;
                        min-width: 90px;
                        overflow-wrap: break-word;
                        max-width: 150px;
                    }
                    .title {
                        font-size: 18px !important;
                        margin-top: 10px !important;
                        word-break: break-word;
                        overflow-wrap: break-word;
                    }
                    .align-right {
                        text-align: right;
                    }
                    .align-center {
                        text-align: center;
                    }
                    th {
                        background-color: #f2f2f2;
                        text-align: center;
                    }
                    .styleDiv {
                        overflow-x: auto;    
                    }
                `}
                </style>
                <div className='styleDiv' style={{ overflowX: 'auto' }}>
                {!laodingDataPlan && (!!currentTime || !!nextTime || !!monthData) && listCategory?.length > 0 && <table >
                    <thead>
                    <tr>
                        <th rowSpan={2} className='align-center'>Hạng mục</th>
                        <th rowSpan={2} className='align-center'>Chỉ số</th>
                        {!!monthData && <th colSpan={3} className='align-center'>{`${monthData?.name || ''} (${dayjs(monthData?.from_date).format('DD/MM')} - ${dayjs(monthData?.to_date).format('DD/MM')})`}</th>}
                        {!!currentTime && <th colSpan={3} className='align-center'>{`${currentTime?.name || ''} (${dayjs(currentTime?.from_date).format('DD/MM')} - ${dayjs(currentTime?.to_date).format('DD/MM')})`}</th>}
                        {!!nextTime && <th className='align-center'>{`${nextTime?.name || ''} (${dayjs(nextTime?.from_date).format('DD/MM')} - ${dayjs(nextTime?.to_date).format('DD/MM')})`}</th>}
                    </tr>
                    <tr>
                        {!!monthData && <><th className='align-right'>Kế hoạch</th>
                        <th className='align-right'>Thực hiện</th>
                        <th className='align-right'>Tỉ lệ</th></>}
                        {!!currentTime && <><th className='align-right'>Kế hoạch</th>
                        <th className='align-right'>Thực hiện</th>
                        <th className='align-right'>Tỉ lệ</th></>}
                        {!!nextTime && <><th className='align-right'>Kế hoạch</th>
                        </>}
                    </tr>
                    </thead>
                    <tbody>
                        {dataTradingReportOverview?.filter(item => listCategory?.includes(item?.code))?.map(item => {
                            const isPercent = percentField?.includes(item?.titles?.[0]?.code)
                            const isLockedField = lockedFields?.includes(item?.titles?.[0]?.code)
                            const dataMonthFirstRow = monthData?.month_fields?.find(month => month?.code == item?.titles?.[0]?.code)
                            const dataMonthFirstRowResult = (!!isLocked && isLockedField) ? dataMonthFirstRow?.result_locked : dataMonthFirstRow?.result
                            const dataFirstCurrentRow = currentTime?.month_fields?.find(month => month?.code == item?.titles?.[0]?.code)
                            const dataFirstCurrentRowResult = (!!isLocked && isLockedField) ? dataFirstCurrentRow?.result_locked : dataFirstCurrentRow?.result
                            const dataFirstNextRow = nextTime?.month_fields?.find(month => month?.code == item?.titles?.[0]?.code)

                            return <>
                                <tr >
                                    <td className='align-center' rowSpan={item?.titles?.length}>{item?.code}</td>
                                    <td>{item?.titles?.[0]?.title}</td>
                                    {!!monthData &&<><td className='align-right'>{!!dataMonthFirstRow?.plan ? (!isPercent ? `${formatNumberToCurrency(+dataMonthFirstRow?.plan)}` : `${formatNumberToCurrency(+dataMonthFirstRow?.plan)}%`) : '--'}</td>
                                    <td className='align-right'>{!!dataMonthFirstRowResult ?(!isPercent ? `${formatNumberToCurrency(+dataMonthFirstRowResult)}` : `${formatNumberToCurrency(+dataMonthFirstRowResult)}%`) : '--'}</td>
                                    <td className='align-right'>{!!dataMonthFirstRow?.gap ? `${formatNumberToCurrency(Number(dataMonthFirstRow?.gap)?.toFixed(2))}%` : '--'}</td></>}
                                    {!!currentTime &&<><td className='align-right'>{!!dataFirstCurrentRow?.plan ? (!isPercent ? `${formatNumberToCurrency(+dataFirstCurrentRow?.plan)}` : `${formatNumberToCurrency(+dataFirstCurrentRow?.plan)}%`) : '--'}</td>
                                    <td className='align-right'>{!!dataFirstCurrentRowResult ?(!isPercent ? `${formatNumberToCurrency(+dataFirstCurrentRowResult)}` : `${formatNumberToCurrency(+dataFirstCurrentRowResult)}%`) : '--'}</td>
                                    <td className='align-right'>{!!dataFirstCurrentRow?.gap ? `${formatNumberToCurrency(Number(dataFirstCurrentRow?.gap)?.toFixed(2))}%` : '--'}</td></>}
                                    {!!nextTime &&<><td className='align-right'>{!!dataFirstNextRow?.plan ? (!isPercent ? `${formatNumberToCurrency(+dataFirstNextRow?.plan)}` : `${formatNumberToCurrency(+dataFirstNextRow?.plan)}%`) : '--'}</td>
                                    </>}
                                    
                                </tr>
                                {item?.titles?.length > 1 && item?.titles?.slice(1)?.map(title => {
                                    const dataMonthCurrentRow = monthData?.month_fields?.find(month => month?.code == title?.code)
                                    const dataNCurrentRow = currentTime?.month_fields?.find(month => month?.code == title?.code)
                                    const dataNNextRow = nextTime?.month_fields?.find(month => month?.code == title?.code)
                                    const isPercent = percentField?.includes(title?.code)
                                    const isLockedField = lockedFields?.includes(title?.code)
                                    const dataMonthCurrentRowResult = (!!isLocked && isLockedField) ? dataMonthCurrentRow?.result_locked : dataMonthCurrentRow?.result
                                    const dataNCurrentRowResult = (!!isLocked && isLockedField) ? dataNCurrentRow?.result_locked : dataNCurrentRow?.result
                                    return <tr>
                                        <td>{title?.title}</td>
                                        {!!monthData && <><td className='align-right'>{!!dataMonthCurrentRow?.plan ? (!isPercent ? `${formatNumberToCurrency(+dataMonthCurrentRow?.plan)}` : `${formatNumberToCurrency(+dataMonthCurrentRow?.plan)}%`) : '--'}</td>
                                        <td className='align-right'>{!!dataMonthCurrentRowResult ? (!isPercent ? `${formatNumberToCurrency(+dataMonthCurrentRowResult)}` : `${formatNumberToCurrency(+dataMonthCurrentRowResult)}%`) : '--'}</td>
                                        <td className='align-right'>{!!dataMonthCurrentRow?.gap ? `${formatNumberToCurrency(Number(dataMonthCurrentRow?.gap)?.toFixed(2))}%` : '--'}</td></>}
                                        {!!currentTime && <><td className='align-right'>{!!dataNCurrentRow?.plan ? (!isPercent ? `${formatNumberToCurrency(+dataNCurrentRow?.plan)}` : `${formatNumberToCurrency(+dataNCurrentRow?.plan)}%`) : '--'}</td>
                                        <td className='align-right'>{!!dataNCurrentRowResult ? (!isPercent ? `${formatNumberToCurrency(+dataNCurrentRowResult)}` : `${formatNumberToCurrency(+dataNCurrentRowResult)}%`) : '--'}</td>
                                        <td className='align-right'>{!!dataNCurrentRow?.gap ? `${formatNumberToCurrency(Number(dataNCurrentRow?.gap)?.toFixed(2))}%` : '--'}</td></>}
                                        {!!nextTime && <><td className='align-right'>{!!dataNNextRow?.plan ? (!isPercent ? `${formatNumberToCurrency(+dataNNextRow?.plan)}` : `${formatNumberToCurrency(+dataNNextRow?.plan)}%`) : '--'}</td>
                                        </>}
                                        
                                    </tr>
                                })}
                            </>
                        })}
                        {(() => {
                            const columnCount = 2 + (!!monthData ? 3 : 0) + (!!currentTime ? 3 : 0) + (!!nextTime ? 1 : 0);
                            return Array.from({ length: rowNum }).map((_, index) => (
                                <tr key={`editable-row-${index}`}>
                                    {Array.from({ length: columnCount }).map((_, index) => (
                                        <td className={index == 0 ? 'align-center' :( index == 1 ? '' : 'align-right')}>
                                            <p contentEditable="true" style={{marginBottom: 0}}></p>
                                        </td>

                                    ))}
                                </tr>
                            ));
                        })()}
                    </tbody>
                </table>}
                </div>
                </div>
                <strong className='title'>{`3. ${rateName}`}</strong>
                <div id='secondTable' style={{fontSize: 12}}>
                    <style>
                        {`
                        table {
                            width: 100%;
                            border-collapse: collapse;
                        }
                        th, td {
                            border: 1px solid #000;
                            padding: 8px;
                            text-align: left;
                            min-width: 90px;
                            overflow-wrap: break-word;
                            max-width: 150px;
                        }
                        .title {
                            font-size: 18px !important;
                            margin-top: 10px !important;
                            word-break: break-word;
                            overflow-wrap: break-word;
                        }
                        .align-right {
                            text-align: right;
                        }
                        .align-center {
                            text-align: center;
                        }
                        th {
                            background-color: #f2f2f2;
                            text-align: center;
                        }
                        .styleDiv {
                            overflow-x: auto;    
                        }
                    `}
                    </style>
                    <div className='styleDiv' style={{ overflowX: 'auto' }}>
                        {!loadingOperationAnalysis && 
                        !!dataOperationAnalysis?.vrGetLastOperationAnalysis?.data?.length && <table className='second-table'>
                            <thead>
                                <tr>
                                    <th className='align-center'>{formatMessage({defaultMessage: 'Danh mục'})}</th>
                                    <th className='align-center'>{`Giải pháp hành động ${dataOperationAnalysis?.vrGetLastOperationAnalysis?.this_plan || 'Wn'}`}</th>
                                    <th className='align-center'>{`Thực hiện hành động ${dataOperationAnalysis?.vrGetLastOperationAnalysis?.this_plan || 'Wn'}`}</th>
                                    <th className='align-center'>{formatMessage({defaultMessage: 'Vấn đề tồn đọng'})}</th>
                                    <th className='align-center'>{`Kế hoạch hành động ${dataOperationAnalysis?.vrGetLastOperationAnalysis?.next_plan || 'Wn+1'}`}</th>
                                </tr>
                            </thead>
                            
                            {dataOperationAnalysis?.vrGetLastOperationAnalysis?.data?.map(item => {
                                return <tr>
                                    <td>{item?.name || ''}</td>
                                    <td dangerouslySetInnerHTML={{ __html: decodeHtml(item?.solution || '') }}></td>
                                    <td dangerouslySetInnerHTML={{ __html: decodeHtml(item?.perform_action || '') }}></td>
                                    <td dangerouslySetInnerHTML={{ __html: decodeHtml(item?.backlog_issues || '') }}></td>
                                    <td dangerouslySetInnerHTML={{ __html: decodeHtml(item?.next_plan || '') }}></td>
                                </tr>
                            })}
                        </table>}
                    </div>
                </div>
            </ModalBody>
            <ModalFooter>
                <div className="form-group d-flex justify-content-end">
                    <button onClick={onHide} type="button" className="btn btn-light btn-elevate mr-3" style={{ width: 100, background: 'gray', color: 'white' }}>
                        {formatMessage({ defaultMessage: "Đóng" })}
                    </button>
                    <button
                        onClick={copyTableToClipboard} type="button" className="btn btn-primary mr-3" style={{ width: 100 }} >
                        {formatMessage({defaultMessage: 'Sao chép'})}
                    </button>
                </div>
            </ModalFooter>
        </Modal>
    )
};

export default memo(PreviewEmailDialog);