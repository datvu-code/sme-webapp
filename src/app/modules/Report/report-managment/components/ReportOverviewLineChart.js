import React, { Fragment, memo, useCallback, useEffect, useMemo, useState, useRef } from 'react';
import {
    Card,
    CardBody,
} from "../../../../../_metronic/_partials/controls";
import _ from 'lodash';
import { formatNumberToCurrency } from '../../../../../utils';
import queryString from 'querystring';
import { useToasts } from 'react-toast-notifications';
import { useLocation } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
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
import { Chart, Line } from 'react-chartjs-2';
import dayjs from 'dayjs';
import { useIntl } from 'react-intl';
import "react-datepicker/dist/react-datepicker.css";
// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';
import SwipperCore, { Navigation } from 'swiper';
// Import Swiper styles
import 'swiper/swiper.scss';
import 'swiper/components/navigation/navigation.scss';
import { rexToRGBAColor } from '../../ReportUIHelper';
import { useReportManagementUIContext } from '../ReportManagementContext';
import query_vrChartPlanReport from '../../../../../graphql/query_vrChartPlanReport';

SwipperCore.use([Navigation]);

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    TooltipChart,
    Legend
);

function hexToRgba(hex, alpha = 1) {
    hex = hex.replace(/^#/, '');
    let r, g, b;
  
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.substring(0, 2), 16);
      g = parseInt(hex.substring(2, 4), 16);
      b = parseInt(hex.substring(4, 6), 16);
    } else {
      throw new Error('Invalid HEX color.');
    }
  
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const options = {
    responsive: true,
    plugins: {
        legend: {
            position: 'bottom',
            labels: {
                boxWidth: 6,
                boxHeigth: 6,
                usePointStyle: { width: 10, height: 10 }
            },
        },
    },
    scales: {
        y: {
            ticks: {
                callback: function (value, index, ticks) {
                    console.log(`Value`, value, index, ticks)
                    return 10;
                }
            }
        }
    }
};

const currentYear = dayjs().year();
const currentMonth = dayjs().month();

export default memo(() => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { addToast, removeAllToasts } = useToasts();
    const [isCopied, setIsCopied] = useState(false);
    const _initSelected = useRef(true);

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

    const {data: dataReport, loading: loadingReportChart} = useQuery(query_vrChartPlanReport, {
        variables: {
            list_store_id,
            chart_type: 'line_or_bar',
            report_type,
            fact_plan_report_id
        },
        skip: !list_store_id || !fact_plan_report_id,
        fetchPolicy: 'cache-and-network'
    })

    const sortedRows = useMemo(() => {
        if(!dataReport?.vrChartPlanReport || !dataReport?.vrChartPlanReport?.rows?.length) return []
        return [...dataReport?.vrChartPlanReport?.rows]?.sort((a, b) => {
            return dayjs(a.from_date).isAfter(dayjs(b.from_date)) ? 1 : -1;
        })}, [dataReport]
    );
    
    const dataReportChart = useMemo(() => ({
        report_charts: [
            {
                "data": sortedRows?.map(item => ({
                    value: item?.nmv,
                    label: `${item?.name} (${dayjs(item?.from_date).format('DD/MM')} - ${dayjs(item?.to_date).format('DD/MM')})`
                })),
                "color": "#f30a0a",
                "description": "Mô tả",
                "defaultSelected": true,
                "unit": "đ",
                "title": "Doanh thu thuần (NMV)",
                "value": dataReport?.vrChartPlanReport?.avg?.nmv
            },
            {
                "data": sortedRows?.map(item => ({
                    value: item?.net_order,
                    label: `${item?.name} (${dayjs(item?.from_date).format('DD/MM')}-${dayjs(item?.to_date).format('DD/MM')})`
                })),
                "color": "#0000d0",
                "description": "Mô tả",
                "defaultSelected": true,
                "unit": null,
                "title": "Số đơn hàng hiệu quả",
                "value": dataReport?.vrChartPlanReport?.avg?.net_order
            },
            {
                "data": sortedRows?.map(item => ({
                    value: item?.traffic,
                    label: `${item?.name} (${dayjs(item?.from_date).format('DD/MM')}-${dayjs(item?.to_date).format('DD/MM')})`
                })),
                "color": "#5ab146",
                "description": "Mô tả",
                "defaultSelected": true,
                "unit": null,
                "title": "Lượt truy cập gian hàng",
                "value": dataReport?.vrChartPlanReport?.avg?.traffic
            },
            {
                "data": sortedRows?.map(item => ({
                    value: item?.conversion_rate,
                    label: `${item?.name} (${dayjs(item?.from_date).format('DD/MM')}-${dayjs(item?.to_date).format('DD/MM')})`
                })),
                "color": "#935fb9",
                "description": "Mô tả",
                "defaultSelected": true,
                "unit": '%',
                "title": "Tỉ lệ chuyển đổi (CR)",
                "value": dataReport?.vrChartPlanReport?.avg?.conversion_rate
            },
            {
                "data": sortedRows?.map(item => ({
                    value: item?.aov,
                    label: `${item?.name} (${dayjs(item?.from_date).format('DD/MM')}-${dayjs(item?.to_date).format('DD/MM')})`
                })),
                "color": "#abe0fd",
                "description": "Mô tả",
                "defaultSelected": true,
                "unit": "đ",
                "title": "Giá trị trung bình 1 đơn hàng (AOV)",
                "value": dataReport?.vrChartPlanReport?.avg?.aov
            },
            {
                "data": sortedRows?.map(item => ({
                    value: item?.gmv,
                    label: `${item?.name} (${dayjs(item?.from_date).format('DD/MM')}-${dayjs(item?.to_date).format('DD/MM')})`
                })),
                "color": "#b4a7d6",
                "description": "Mô tả",
                "defaultSelected": false,
                "unit": 'đ',
                "title": "Doanh thu (GMV)",
                "value": dataReport?.vrChartPlanReport?.avg?.gmv
            },
            {
                "data": sortedRows?.map(item => ({
                    value: item?.total_cost,
                    label: `${item?.name} (${dayjs(item?.from_date).format('DD/MM')}-${dayjs(item?.to_date).format('DD/MM')})`
                })),
                "color": "#daa520",
                "description": "Mô tả",
                "defaultSelected": false,
                "unit": 'đ',
                "title": "Tổng chi phí thúc đẩy",
                "value": dataReport?.vrChartPlanReport?.avg?.total_cost
            },
            {
                "data": sortedRows?.map(item => ({
                    value: item?.cancellation_rate,
                    label: `${item?.name} (${dayjs(item?.from_date).format('DD/MM')}-${dayjs(item?.to_date).format('DD/MM')})`
                })),
                "color": "#8a2be2",
                "description": "Mô tả",
                "defaultSelected": false,
                "unit": "%",
                "title": "Tỷ lệ hủy",
                "value": dataReport?.vrChartPlanReport?.avg?.cancellation_rate
            },
            {
                "data": sortedRows?.map(item => ({
                    value: item?.gmv_rate,
                    label: `${item?.name} (${dayjs(item?.from_date).format('DD/MM')}-${dayjs(item?.to_date).format('DD/MM')})`
                })),
                "color": "#97610c",
                "description": "Mô tả",
                "defaultSelected": false,
                "unit": "%",
                "title": "% Chi phí thúc đẩy/NMV",
                "value": dataReport?.vrChartPlanReport?.avg?.gmv_rate
            },
        ]
    }), [dataReport, sortedRows]);
    
    const [currentSelected, setCurrentSelected] = useState([]);

    useMemo(
        () => {
            if (!dataReportChart || dataReportChart?.report_charts?.length == 0 || !_initSelected.current) return;

            let selectedChartDefault = dataReportChart?.report_charts
                ?.filter(_chart => !!_chart?.defaultSelected)
                ?.map(_chart => _chart?.title)
            setCurrentSelected(selectedChartDefault || []);
            _initSelected.current = false;
        }, [dataReportChart]
    );

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(
            () => {
                setIsCopied(false);
            }, 1500
        )
    };

    const dataLineChart = useMemo(
        () => {
            if (!dataReport || sortedRows?.length == 0) return {labels: [], datasets: []};
            let labelLineChart = dataReportChart?.report_charts ? dataReportChart?.report_charts[0]?.data?.map(_chart => _chart?.label) : [];
            return {
                labels: labelLineChart,
                datasets: dataReportChart?.report_charts?.filter(_static => currentSelected?.some(_selected => _selected === _static?.title))?.map(kind => {
                    let parseValue = kind?.data?.map(item => {
                        if(!!item?.value) {
                            return item?.value
                        }
                        return 0
                    });
                    let maxValue = Math.max(...parseValue);
                    let total = _.reduce(parseValue, (sum, n) => sum + n, 0);
                    if (['Doanh thu thuần (NMV)', 'Số đơn hàng hiệu quả', 'Giá trị trung bình 1 đơn hàng (AOV)', 'Doanh thu (GMV)', 'Tổng chi phí thúc đẩy']?.includes(kind?.title)) {
                        return {
                            label: kind?.title,
                            type: 'bar',
                            borderWidth: 1,
                            data: kind?.data?.map(_chart => ({
                                x: !!_chart?.value ? _chart?.value : 0,
                                y: total > 0 ? ((_chart?.value / maxValue) * 100).toFixed() : 0
                            })),
                            borderColor: kind?.color,
                            backgroundColor: hexToRgba(kind?.color, 0.5),
                        }
                    }

                    return {
                        label: kind?.title,
                        type: 'line',
                        data: kind?.data?.map(_chart => ({
                            x: !!_chart?.value ? _chart?.value : 0,
                            y: total > 0 ? ((_chart?.value / maxValue) * 100).toFixed() : 0
                        })),
                        borderColor: kind?.color,
                        backgroundColor: kind?.color,
                        pointStyle: 'circle',
                        fill: false,
                        pointRadius: 2,
                        pointHoverRadius: 3,
                        tension: 0.1
                    }
                })
            }
        }, [dataReportChart, currentSelected, dataReportChart?.report_charts, dataReport, dataReport?.vrChartPlanReport, sortedRows]
    );

    const onSelectedStatic = useCallback(
        (_static) => {
            setCurrentSelected(prev => {
                if (prev?.some(_selected => _selected === _static?.title)) {
                    if (currentSelected?.length < 2) {
                        removeAllToasts();
                        addToast(formatMessage({ defaultMessage: 'Phải có ít nhất 1 chỉ số' }), { appearance: 'warning' });
                        return prev;
                    }
                    return prev?.filter(_selected => _selected != _static?.title)
                } else {
                    if (currentSelected?.length > 4) {
                        removeAllToasts();
                        addToast(formatMessage({ defaultMessage: 'Chỉ có thể chọn tối đa 5 chỉ số' }), { appearance: 'warning' });
                        return prev;
                    } else {
                        return prev.concat(_static?.title)
                    }
                }
            })
        }, [options, currentSelected]
    );

    return (
        <Card>
            <CardBody>
                {
                    loadingReportChart && <div className='text-center w-100 mt-6' style={{ position: 'absolute' }} >
                        <span className="ml-3 spinner spinner-primary"></span>
                    </div>
                }
                <Swiper
                    onSlideChange={() => { }}
                    onSwiper={(swiper) => { }}
                    observer={true}
                    observeParents={true}
                    freeMode={true}
                    watchSlidesVisibility={true}
                    watchSlidesProgress={true}
                    modules={[Navigation]}
                    navigation={{ clickable: true }}
                    style={{ padding: '5px 0px' }}
                    autoplay={{
                        delay: 3000,
                        disableOnInteraction: false
                    }}
                    breakpoints={{
                        0: {
                            slidesPerView: 1,
                            slidesPerGroup: 1,
                            spaceBetween: 10
                        },
                        480: {
                            slidesPerView: 2,
                            slidesPerGroup: 2,
                            spaceBetween: 10
                        },
                        768: {
                            slidesPerView: 4,
                            slidesPerGroup: 4,
                            spaceBetween: 10,
                        },
                        1024: {
                            slidesPerView: 4,
                            slidesPerGroup: 4,
                            spaceBetween: 15
                        },
                        1280: {
                            slidesPerView: 5,
                            slidesPerGroup: 5,
                            spaceBetween: 15
                        },
                        1500: {
                            slidesPerView: 5,
                            slidesPerGroup: 5,
                            spaceBetween: 20
                        }
                    }}
                >
                    {!loadingReportChart && dataReportChart?.report_charts?.map(
                        (_static, index) => (
                            <SwiperSlide key={`static-report-${index}`}>
                                <div
                                    className='filter-block-report d-flex flex-column'
                                    onClick={() => onSelectedStatic(_static)}
                                    style={currentSelected?.some(_selected => _selected === _static?.title) ? {
                                        borderTop: `4px solid ${_static?.color}`,
                                        background: rexToRGBAColor(_static?.color, .08)
                                    } : {}}
                                >
                                    <div className="d-flex flex-column">
                                        <p className="filter-block-report-title d-flex justify-content-between">
                                            <span>{_static?.title}</span>
                                            <OverlayTrigger
                                                overlay={
                                                    <Tooltip title='#1234443241434' style={{ color: 'red' }}>
                                                        <span>
                                                            {isCopied ? `${formatMessage({ defaultMessage: 'Copy thành công' })}` : `Copy to clipboard`}
                                                        </span>
                                                    </Tooltip>
                                                }
                                            >
                                                <div>
                                                    <i onClick={(e) => {
                                                        e.stopPropagation();
                                                        onCopyToClipBoard(Number(_static?.value).toFixed(2));
                                                    }} className="far fa-copy"></i>
                                                </div>
                                            </OverlayTrigger>
                                        </p>
                                        <span className="txt-value">{formatNumberToCurrency(_static?.value)}{_static?.unit}</span>
                                    </div>
                                </div>
                            </SwiperSlide>
                        )
                    )}
                </Swiper>

                <div className='d-flex flex-row-reverse justify-content-between align-items-center mt-8'>
                    <p>{formatMessage({ defaultMessage: 'Đã chọn' })} {currentSelected?.length}/5</p>
                </div>

                <Line
                    data={dataLineChart}
                    style={{ maxHeight: '300px' }}
                    options={{
                        responsive: true,
                        interaction: {
                            mode: 'index',
                            intersect: false,
                        },
                        stacked: false,
                        plugins: {
                            legend: {
                                align: 'center',
                                position: 'bottom',
                                labels: {
                                    padding: 30,
                                    boxWidth: 6,
                                    boxHeigth: 6,
                                    pointStyle: 'rect',
                                    usePointStyle: { width: 6, height: 6, borderRadius: 8 }
                                },
                            },
                            datalabels: {
                                display: false
                            },
                            tooltip: {
                                callbacks: {
                                    label: function (context) {
                                        let { unit } = _.find(dataReportChart?.report_charts, { title: context?.dataset?.label });

                                        var label = context.dataset.label || '';
                                        if (context.raw.x !== null) {
                                            label += ': ' + formatNumberToCurrency(context.raw.x) + `${unit || ''}`;
                                        }
                                        return label;
                                    }
                                }
                            }
                        },
                        scales: {
                            y: {
                                min: 0,
                                grid: {
                                    borderDash: [4]
                                },
                                ticks: {
                                    stepSize: 20,
                                    callback: function (value, index, values) {
                                        return ''
                                    }
                                }
                            },
                            x: {
                                grid: {
                                    borderColor: '#3c7ed5',
                                    borderWidth: 2,
                                    tickWidth: 3,
                                    tickColor: '#3c7ed5'
                                },
                            }
                        }
                    }}
                />

            </CardBody>
        </Card>
    )
});
