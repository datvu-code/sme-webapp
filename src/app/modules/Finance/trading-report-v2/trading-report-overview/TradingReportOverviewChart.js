import React, { memo, useMemo } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    PointElement,
    LineElement,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Bar } from 'react-chartjs-2';
import query_getFinanceDashboardChart from '../../../../../graphql/query_getFinanceDashboardChart';
import { useQuery } from '@apollo/client';
import { KEY_FINANCE_DASHBOARD_CHART } from '../TradingReportHelper';
import { useIntl } from 'react-intl';
import { abbrNum, formatNumberToCurrency } from '../../../../../utils';
import query_cfGetFinanceReport from '../../../../../graphql/query_cfGetFinanceReport';
import query_cfGetFinanceReportChart from '../../../../../graphql/query_cfGetFinanceReportChart';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ChartDataLabels,
    PointElement,
    LineElement,
);

const TradingReportOverviewChart = ({ variables }) => {
    const { formatMessage } = useIntl();
    const {data: dataChart, loading} = useQuery(query_cfGetFinanceReportChart, {
        variables: {
            ...variables,
            filters: {
                ...variables?.filters,
                chart_codes: Object.keys(KEY_FINANCE_DASHBOARD_CHART)
            }
        },
        fetchPolicy: 'cache-and-network'
    })
    
    const chartDashboard = useMemo(() => {
        if (!dataChart) return {};
    
        const headers = dataChart?.cfGetFinanceReportChart?.data?.headers || {};
        const rows = dataChart?.cfGetFinanceReportChart?.data?.rows || [];

        const POSITIVE_KEYS = [
            'net_revenue',
            'gross_profit',
            'total_accounting_profit_before_tax'
        ];
    
        return {
            labels: Object.values(headers),
            datasets: rows.map(row => {
                const key = row.code;
                const isLine = ['gross_profit', 'total_accounting_profit_before_tax'].includes(key);
                return {
                    label: formatMessage(KEY_FINANCE_DASHBOARD_CHART[key]?.label),
                    data: Object.keys(headers).map(hKey => {
                        const v = row.values[hKey]?.value ?? 0;
                        return POSITIVE_KEYS.includes(key) ? v : -Math.abs(v);
                    }),
                    backgroundColor: KEY_FINANCE_DASHBOARD_CHART[key]?.color,
                    borderColor: KEY_FINANCE_DASHBOARD_CHART[key]?.color,
                    type: isLine ? "line" : "bar",
                    borderDash: isLine ? [10] : undefined,
                    tension: isLine ? 0.4 : undefined,
                    categoryPercentage: 0.4,
                    barPercentage: 0.5,
                };
            })
        };
    }, [dataChart]);
    
    return (
        <div className='mt-2 mb-8'>
            <div style={{ position: 'relative', minHeight: 300 }}>
                {loading && <div style={{ position: 'absolute', top: '20%', left: '50%', zIndex: 99 }}>
                    <span className="spinner spinner-primary" />
                </div>}
                {!loading && (
                    <Bar
                        style={{ maxHeight: 450 }}
                        data={chartDashboard}
                        options={{
                            interaction: {
                                mode: 'index',
                                intersect: false,
                            },
                            plugins: {
                                title: {
                                    display: false,
                                    text: 'Chart.js Bar Chart - Stacked',
                                },
                                legend: {
                                    align: 'center',
                                    position: 'right',
                                    onClick: (e) => {
                                        e.stopPropagation()
                                    },
                                    labels: {
                                        padding: 15,
                                        boxWidth: 8,
                                        boxHeigth: 8,
                                        pointStyle: 'circle',
                                        usePointStyle: { width: 4, height: 4, borderRadius: 4 }
                                    },
                                },
                                datalabels: {
                                    anchor: 'end',
                                    align: 'top',
                                    formatter: function (value, context) {
                                        if (context.dataset.key == 'revenue_sell') {
                                            return `${abbrNum(value)}`
                                        }

                                        return null
                                    }
                                },
                                tooltip: {
                                    callbacks: {
                                        label: function (context) {
                                            let label = context.dataset.label || '';
                                            if (context.raw !== null) {
                                                const price = ['net_revenue', 'gross_profit', 'total_accounting_profit_before_tax']?.includes(context?.dataset?.key )
                                                    ? formatNumberToCurrency(context.raw)
                                                    : formatNumberToCurrency(Math.abs(context.raw));
                                                label += ': ' + price + 'đ';
                                            }
                                            return label;
                                        }
                                    }
                                }
                            },
                            scales: {
                                x: {
                                    stacked: true,
                                    grid: {
                                        borderDash: [4]
                                    },
                                },
                                y: {
                                    stacked: true,
                                    grid: {
                                        color: (context) => {
                                            if (context?.tick?.value == 0) {
                                                return '#000000'
                                            }

                                            return '#d2d2d2'
                                        },
                                        borderDash: (context) => {
                                            if (context?.tick?.value == 0) {
                                                return [0]
                                            }

                                            return [4]
                                        },
                                    },
                                    afterFit: (context) => {
                                        context.paddingTop += 20;
                                    },
                                    ticks: {
                                        callback: function (value) {
                                            return value >= 0 ? `${abbrNum(value)}` : `-${abbrNum(Math.abs(value))}`
                                        }
                                    },
                                    beginAtZero: true
                                },
                            },
                        }}
                    />
                )}
            </div>
        </div>
    )
};

export default memo(TradingReportOverviewChart);