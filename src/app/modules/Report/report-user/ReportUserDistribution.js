import { BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { sumBy } from 'lodash';
import React, { memo, useCallback, useMemo, useState, useEffect, useRef } from "react";
import { Bar } from 'react-chartjs-2';
import { useIntl } from "react-intl";
import { useLocation, useHistory } from 'react-router-dom';
import queryString from 'querystring';
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import {
    Card, CardBody,
} from "../../../../_metronic/_partials/controls";
import { Button, TableBasic, Tooltip as UITooltip } from '../../../../ui/common';
import { formatNumberToCurrency } from '../../../../utils';
import { useToasts } from 'react-toast-notifications';
import dayjs from 'dayjs';
import { saveAs } from "file-saver";
import mutate_report_customer_area_export from '../../../../graphql/mutate_report_customer_area_export';
import { useMutation } from '@apollo/client';
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';

ChartJS.register(
    Tooltip,
    Legend,
    ChartDataLabels,
    CategoryScale,
    LinearScale,
    BarElement,
);

const ReportUserDistribution = ({ dataReportBars, loadingReportBars, variables }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const page = useMemo(() => parseInt(params?.page) || 1, [params?.page]);
    const { addToast } = useToasts();

    const columns = useMemo(() => {
        return [
            {
                key: 'name',
                title: formatMessage({ defaultMessage: 'Tỉnh/Thành phố' }),
                width: '30%',
            },
            {
                key: 'userCount',
                title: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        {formatMessage({ defaultMessage: 'Số người mua' })}
                        <UITooltip content="Tổng số người mua theo từng khu vực theo bộ lọc đã chọn">
                            <span style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                                </svg>
                            </span>
                        </UITooltip>
                    </span>
                ),
                width: '15%',
                align: 'center',
            },
            {
                key: 'userPercent',
                title: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        {formatMessage({ defaultMessage: '% Người mua' })}
                        <UITooltip content="Tỷ lệ phần trăm tổng số người mua theo từng khu vực theo bộ lọc đã chọn">
                            <span style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                                </svg>
                            </span>
                        </UITooltip>
                    </span>
                ),
                width: '15%',
                align: 'center',
            },
            {
                key: 'revenueCount',
                title: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        {formatMessage({ defaultMessage: 'Doanh số' })}
                        <UITooltip content="Doanh số thu được theo từng khu vực theo bộ lọc đã chọn">
                            <span style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                                </svg>
                            </span>
                        </UITooltip>
                    </span>
                ),
                width: '25%',
                align: 'center',
            },
            {
                key: 'revenuePercent',
                title: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        {formatMessage({ defaultMessage: '% Doanh số' })}
                        <UITooltip content="Tỷ lệ phần trăm doanh số theo từng khu vực theo bộ lọc đã chọn">
                            <span style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                                </svg>
                            </span>
                        </UITooltip>
                    </span>
                ),
                width: '15%',
                align: 'center',
            },
        ];
    }, [formatMessage]);

    const dataReport = useMemo(
        () => {
            if (!dataReportBars?.report_customer_area || dataReportBars?.report_customer_area?.data?.length == 0) return [];

            let [totalUser, totalRevenue] = [
                sumBy(dataReportBars?.report_customer_area?.data, item => item.value),
                sumBy(dataReportBars?.report_customer_area?.data, item => item.value2),
            ];
            const data = dataReportBars?.report_customer_area?.data?.map(item => {
                const { label, value, value2 } = item || {};

                return {
                    name: label,
                    userCount: value,
                    revenueCount: value2,
                    userPercent: totalUser > 0 ? ((value / totalUser) * 100).toFixed() : 0,
                    revenuePercent: totalRevenue > 0 ? ((value2 / totalRevenue) * 100).toFixed() : 0,
                }
            });

            return data;
        }, [dataReportBars]
    );

    const paginatedData = useMemo(() => {
        if (!dataReport?.length) return [];
        return dataReport.slice(5 * (page - 1), 5 + 5 * (page - 1));
    }, [dataReport, page]);

    const renderBody = useCallback(
        (data) =>
            data.map((item) => (
                <tr key={item?.name} style={{ borderBottom: '1px solid #D9D9D9' }}>
                    <td style={{ verticalAlign: 'top' }}>
                        {item?.name}
                    </td>
                    <td style={{ verticalAlign: 'top', textAlign: 'center' }}>
                        {formatNumberToCurrency(item?.userCount)}
                    </td>
                    <td style={{ verticalAlign: 'top', textAlign: 'center' }}>
                        <span>{formatNumberToCurrency(item?.userPercent)}%</span>
                    </td>
                    <td style={{ verticalAlign: 'top', textAlign: 'center' }}>
                        {formatNumberToCurrency(item?.revenueCount)}đ
                    </td>
                    <td style={{ verticalAlign: 'top', textAlign: 'center' }}>
                        <span>{formatNumberToCurrency(item?.revenuePercent)}%</span>
                    </td>
                </tr>
            )),
        []
    );

    const prevVariablesRef = useRef();
    useEffect(() => {
        if (prevVariablesRef.current !== undefined) {
            const variablesChanged = JSON.stringify(variables) !== JSON.stringify(prevVariablesRef.current);
            if (variablesChanged) {
                const currentParams = queryString.parse(location.search.slice(1, 100000));
                if (currentParams.page && currentParams.page !== '1') {
                    const newParams = { ...currentParams, page: 1 };
                    history.push(`${location.pathname}?${queryString.stringify(newParams)}`);
                }
            }
        }
        prevVariablesRef.current = variables;
    }, [variables, location.pathname, history]);

    const isEmptyDataArea = useMemo(
        () => {
            if (!dataReportBars?.report_customer_area || dataReportBars?.report_customer_area?.data?.length == 0) return true;

            return dataReportBars?.report_customer_area?.data?.every(item => !item?.value);
        }, [dataReportBars]
    );

    const dataSetsChart = useMemo(
        () => {
            return [
                {
                    label: 'Số người mua',
                    data: dataReportBars?.report_customer_area?.data?.slice(0, 5)?.map(item => {
                        let totalValue = dataReportBars?.report_customer_area?.total;

                        return {
                            x: totalValue > 0 ? ((item?.value / totalValue) * 100).toFixed() : 0,
                            y: item?.value,
                        }
                    }),
                    borderColor: '#0099FF',
                    backgroundColor: '#0099FF',
                    barThickness: 'flex',
                    group: true,
                    categoryPercentage: 0.5,
                    barPercentage: 0.8
                },
                {
                    label: 'Doanh số',
                    data: dataReportBars?.report_customer_area?.data?.slice(0, 5)?.map(item => {
                        let totalValue = dataReportBars?.report_customer_area?.total2;

                        return {
                            x: totalValue > 0 ? ((item?.value2 / totalValue) * 100).toFixed() : 0,
                            y: item?.value2,
                        }
                    }),
                    isUnit: true,
                    borderColor: '#FF6633',
                    backgroundColor: '#FF6633',
                    barThickness: 'flex',
                    group: true,
                    categoryPercentage: 0.5,
                    barPercentage: 0.8
                }
            ];
        }, [dataReportBars]
    );

    const maxWidthBar = useMemo(() => {
        const defaultWidth = 400;
        if (!dataReportBars?.report_customer_area || dataReportBars?.report_customer_area?.data?.length == 0) return defaultWidth;

        if (dataReportBars?.report_customer_area?.data?.length < 3) return 200;
        if (dataReportBars?.report_customer_area?.data?.length >= 3 || dataReportBars?.report_customer_area?.data?.length < 5) return 400;

    }, [dataReportBars?.report_customer_area?.data]);

    const [cfExportReportCustomerArea, { loading: loadingCfExportReportCustomerArea }] = useMutation(mutate_report_customer_area_export)

    const onExportFile = useCallback(async () => {
        try {
            const { data } = await cfExportReportCustomerArea({
                variables: {
                    ...variables,
                    page: 1,
                    pageSize: 64,
                }
            })

            if (!!data?.report_customer_area_export?.success) {
                const nameFileExport = `Baocaotheotinhthanhpho_${dayjs()
                    .format("DD/MM/YYYY")
                    .replaceAll("/", "")}.xlsx`
                saveAs(data?.report_customer_area_export?.data, nameFileExport)
                addToast(formatMessage({ defaultMessage: "Xuất file thành công" }), {
                    appearance: "success",
                });
            } else {
                addToast(data?.report_customer_area_export?.message || formatMessage({ defaultMessage: "Xuất file thất bại" }), {
                    appearance: "error",
                })
            }
        } catch (err) {
            addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra, xin vui lòng thử lại" }), {
                appearance: "error",
            });
        }
    }, [variables])

    return (
        <>
            <LoadingDialog show={loadingCfExportReportCustomerArea} />
            <Card className="mt-4">
                <CardBody>
                    <p className="txt-title mb-6" style={{ fontSize: '1.25rem', color: '#000000', fontWeight: 'bold' }}>
                        {formatMessage({ defaultMessage: "Phân bổ người mua theo tỉnh/thành phố" })}
                    </p>

                    {!loadingReportBars && (
                        <>
                            {isEmptyDataArea && (
                                <div className='d-flex  align-items-center justify-content-center'>
                                    <div className='d-flex flex-column align-items-center justify-content-center mb-8 mt-2'>
                                        <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                        <span className='mt-4'>
                                            {formatMessage({ defaultMessage: "Chưa có dữ liệu biểu đồ" })}
                                        </span>
                                    </div>
                                </div>
                            )}
                            {!isEmptyDataArea && (
                                <Bar
                                    style={{ maxHeight: maxWidthBar }}
                                    data={{
                                        labels: dataReportBars?.report_customer_area?.data?.slice(0, 5)?.map(item => {
                                            let label;

                                            if (item?.label?.startsWith('Thành phố')) {
                                                label = item?.label?.replace('Thành phố ', 'Tp.')
                                            } else {
                                                label = item?.label
                                            }

                                            return label;
                                        }),
                                        datasets: dataSetsChart
                                    }}
                                    options={{
                                        indexAxis: 'y',
                                        elements: {
                                            bar: {
                                                borderWidth: 0,
                                            },
                                        },
                                        responsive: true,
                                        plugins: {
                                            legend: {
                                                display: true,
                                                position: 'bottom',
                                                labels: {
                                                    padding: 30,
                                                    boxWidth: 6,
                                                    boxHeigth: 6,
                                                    pointStyle: 'rect',
                                                    usePointStyle: { width: 6, height: 6, borderRadius: 8 }
                                                },
                                            },
                                            title: {
                                                display: false,
                                                font: {
                                                    size: 14
                                                },
                                            },
                                            tooltip: {
                                                position: 'average',
                                                callbacks: {
                                                    label: function (context) {
                                                        let label = context.dataset.label || '';
                                                        if (context.raw.x !== null) {
                                                            label += `: ${formatNumberToCurrency(context?.raw?.y || 0)}${context?.dataset?.isUnit ? 'đ' : ''}`;
                                                        }
                                                        return label;
                                                    }
                                                }

                                            },
                                            datalabels: {
                                                anchor: 'end',
                                                align: 'end',
                                                formatter: function (value, context) {
                                                    if (!!context?.dataset?.isUnit) {
                                                        return formatNumberToCurrency(value?.y) + 'đ';
                                                    }
                                                    return formatNumberToCurrency(value?.y);
                                                }
                                            },
                                        },
                                        scales: {
                                            x: {
                                                min: 0,
                                                max: 100,
                                                grid: {
                                                    display: false,
                                                },
                                                afterFit: (context) => {
                                                    const isAdd = dataSetsChart?.some(_chart => _chart?.data?.some(_data => Number(_data?.x) >= 95));
                                                    const paddingAdd = isAdd ? 60 : 0;

                                                    context.paddingRight += paddingAdd;
                                                },
                                                ticks: {
                                                    stepSize: 20,
                                                    callback: function (value, index, values) {
                                                        return `${value}%`
                                                    }
                                                },
                                            },
                                            y: {
                                                grid: {
                                                    display: false
                                                },
                                            }
                                        }
                                    }}
                                />
                            )}
                        </>
                    )}

                    <div className="col-12 d-flex justify-content-end">
                        <Button
                            variant="primary"
                            size="large"
                            onClick={onExportFile}
                        >
                            {formatMessage({ defaultMessage: "Xuất file" })}
                        </Button>
                    </div>

                    <div className="mt-6">
                        <TableBasic
                            columns={columns}
                            data={paginatedData}
                            renderBody={renderBody}
                            loading={loadingReportBars}
                            error={null}
                            emptyMessage={formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}
                            pagination={
                                dataReportBars?.report_customer_area?.data?.length > 0
                                    ? {
                                        page,
                                        totalPage: Math.ceil((dataReportBars?.report_customer_area?.data?.length || 0) / 5),
                                        limit: 5,
                                        totalRecord: dataReportBars?.report_customer_area?.data?.length || 0,
                                        count: paginatedData?.length || 0,
                                        loading: loadingReportBars,
                                        basePath: location.pathname,
                                        showOptions: false,
                                    }
                                    : null
                            }
                        />
                    </div>
                </CardBody>
            </Card>
        </>
    )
};

export default memo(ReportUserDistribution);
