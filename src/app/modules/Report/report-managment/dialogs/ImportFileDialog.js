import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useToasts } from 'react-toast-notifications';
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import axios from "axios";
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import LoadingDialog from '../../../Finance/manager-cost-price/dialog/LoadingDialog';
import { formatNumberToCurrency } from '../../../../../utils';
import { saveAs } from 'file-saver';
import { useSelector } from 'react-redux';
import { useIntl } from "react-intl";
import dayjs from 'dayjs';
import makeAnimated from 'react-select/animated';
import Select from 'react-select'
import query_getFactPlanReportTemplate from '../../../../../graphql/query_getFactPlanReportTemplate';
import { useReportManagementUIContext } from '../ReportManagementContext';
import mutate_importFactPlanReport from '../../../../../graphql/mutate_importFactPlanReport';
import query_getFactPlanReport from '../../../../../graphql/query_getFactPlanReport';
import { CIRCLE_CHECK_SVG, TRIANGLE_ALERT_SVG } from '../ReportManagementUIHelper';
import {useHistory} from 'react-router-dom'

const animatedComponents = makeAnimated();

const currentYear = dayjs().year();
const currentMonth = dayjs().month();

const ImportFileDialog = ({
    uploadFile,
    onHide,
    setDataResult,
    propStore,
    propMonth,
    propYear
}) => {
    const {formatMessage} = useIntl()
    const user = useSelector((state) => state.auth.user);
    const history = useHistory();
    const { addToast } = useToasts();
    const {dataStore, loadingStore, dataMonthYear, loadingDataMonthYear} = useReportManagementUIContext()
    const inputRef = useRef(null);
    const [linkFile, setLinkFile] = useState(null);
    const [year, setYear] = useState(null);
    const [month, setMonth] = useState(null);
    const [store, setStore] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [loading, setLoading] = useState(false)
    const [loadingSubmit, setLoadingSubmit] = useState(false)


    const resetData = () => {
        setLinkFile(null)
        setFileName(null)
        onHide();
    }

    const dim_report_date_id = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            return dataMonthYear?.dimReportDateOption?.options?.find(item => item?.year == year && item?.month == month)?.id
        }
        return null
    }, [year, month, loadingDataMonthYear, dataMonthYear])

    const { data: dataTemplate, loading: loadingDataTemplate } = useQuery(query_getFactPlanReportTemplate, {
        variables: {
            month: month,
            year: year,
            store_id: store
        },
        fetchPolicy: 'cache-and-network',
        skip: !month || !year || !store
    });

    const [currentStore, optionsStore] = useMemo(() => {
        let _options = dataStore?.sc_stores?.map(_store => {
                let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url, channel: _channel?.code }
            }) || [];

        let _current =  _options.find(_store => !!_store?.value && store == _store.value)

        return [_current, _options]
    }, [dataStore, store]);

    // const yearOptions = Array.from({ length: 6 }, (_, i) => currentYear + i)?.map(year => ({
    //     label: year,
    //     value: year
    // }));

    const yearOptions = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            const uniqueYears = Array.from(new Set(dataMonthYear?.dimReportDateOption?.options?.map(option => option.year)));
            return uniqueYears.map(year => ({
                label: year,
                value: year
            }));
        }
        return [];
    }, [loadingDataMonthYear, dataMonthYear]);

    const monthOptions = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            const uniqueMonths = Array.from(new Set(dataMonthYear?.dimReportDateOption?.options?.map(option => option.month)));
            return uniqueMonths.map(month => ({
                label: `Tháng ${month}`,
                value: month
            }));
        }
        return [];
    }, [loadingDataMonthYear, dataMonthYear]);


    // const monthOptions = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `Tháng ${i + 1}` }));

    const filteredMonthOptions = useMemo(() => {
        // if (!year || year == currentYear) {
        //     return monthOptions.filter(option => option.value >= currentMonth )
        // }
        return monthOptions
    }, [currentMonth, currentYear, year, monthOptions]);

    useMemo(() => {
        if(!year) {
            setYear(+propYear || currentYear)
        }
        if(!month) {
            setMonth(+propMonth || currentMonth + 1)
        }
        if(!store && optionsStore?.length) {
            setStore(propStore?.value || optionsStore[0]?.value)
        }
    }, [currentYear,currentMonth, year, month, store, optionsStore, propMonth, propYear, propStore])

    const [importFactPlanReport] = useMutation(mutate_importFactPlanReport, {
        awaitRefetchQueries: true,
        refetchQueries: ['getFactPlanReport']
    })

    const {data: dataPlan, loading: laodingDataPlan} = useQuery(query_getFactPlanReport, {
        variables: {
            fact_plan_report_id: dim_report_date_id,
            store_id: +store
        },
        fetchPolicy: 'cache-and-network',
    })

    const importFile = useCallback(async () => {
        setLoadingSubmit(true)
        let { data } = await importFactPlanReport({
            variables: {
                file_url: linkFile,
                dim_report_date_id,
                store_id: +store
            },
            refetchQueries: ['getFactPlanReport']
        })
        setLoadingSubmit(false)
        history.push(`/report/managment?tab=report&year=${year}&month=${month}&store=${store}`)
        if (data?.importFactPlanReport?.success == 1) {
            if(data?.importFactPlanReport?.total == data?.importFactPlanReport?.total_success) {
                addToast(formatMessage({defaultMessage:'Nhập file kế hoạch thành công'}), { appearance: 'success' });
            } else {
                setDataResult({
                    total: data?.importFactPlanReport?.total,
                    total_error: data?.importFactPlanReport?.total_error,
                    total_success: data?.importFactPlanReport?.total_success,
                    errors: data?.importFactPlanReport?.list_error
                })
            }
            resetData();
        } else {
            addToast(data?.importFactPlanReport?.message || formatMessage({defaultMessage:"Nhập file kế hoạch không thành công"}), { appearance: 'error' });
        }
    }, [linkFile, store])


    const handleFileChange = useCallback(async (event) => {
        const fileObj = event.target.files && event.target.files[0];
        if (!fileObj) {
            return;
        }

        if (event.target.files[0].size > 2 * 1024 * 1024) {
            addToast(formatMessage({ defaultMessage: 'Dung lượng file tối đa 2MB' }), { appearance: 'error' });
            return;
        }

        setLoading(true)
        try {
            let formData = new FormData();
            formData.append('type', 'file')
            formData.append('file', fileObj, fileObj.name)
            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
                // cancelToken: new CancelToken(function executor(c) {
                //     refCancel.current = c;
                // }),
            })
            if (res.data?.success) {
                setLinkFile(res.data?.data.source)
                setFileName(fileObj.name)
            } else {
                addToast(formatMessage({defaultMessage:'Tải file không thành công.'}), { appearance: 'error' });
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            setLoading(false)
        }
    }, [])

    return (
        <Modal
            size="md"
            show={!!uploadFile}
            aria-labelledby="example-modal-sizes-title-sm"
            dialogClassName="modal-show-connect-product"
            centered
            onHide={resetData}
            backdrop={true}
        >
            <Modal.Header closeButton={true}>
                <Modal.Title>
                    {formatMessage({defaultMessage:'Nhập kế hoạch'})}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default px-10 pb-15">
            <div className='row d-flex align-items-center'>
                    <div className='col-3 mb-5'>{formatMessage({defaultMessage:'Gian hàng'})}</div>
                    <div className='col-9 px-0 mb-5' style={{zIndex: 10}}>
                        <Select
                            style={{zIndex: 10}}
                            value={currentStore}
                            options={optionsStore}
                            components={animatedComponents}
                            className='w-100 select-report-custom'
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            isLoading={loadingStore}
                            onChange={value => {
                                setStore(value?.value)
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>
                                    {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                    {option.label}
                                </div>
                            }}
                        />
                    </div>
                </div>
                <div className='row d-flex align-items-center'>
                    <div className='col-3 mb-5'>{formatMessage({defaultMessage:'Năm áp dụng'})}</div>
                    <div className='col-9 px-0 mb-5' style={{zIndex: 9}}>
                        <Select
                            style={{zIndex: 9}}
                            value={yearOptions?.find(
                                years => {
                                    return years?.value == year
                                }
                            )}
                            options={yearOptions}
                            components={animatedComponents}
                            className='w-100 select-report-custom'
                            placeholder={formatMessage({ defaultMessage: 'Năm' })}
                            onChange={value => {
                                if(value?.value == currentYear) {
                                    setMonth(currentMonth + 1)
                                }
                                setYear(value?.value)
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>
                                    {option.label}
                                </div>
                            }}
                        />
                    </div>
                </div>
                <div className='row d-flex align-items-center'>
                    <div className='col-3 mb-5'>{formatMessage({defaultMessage:'Tháng áp dụng'})}</div>
                    <div className='col-9 px-0 mb-5' style={{zIndex: 8}}>
                        <Select
                            value={filteredMonthOptions?.find(
                                months => {
                                    return months?.value == month
                                }
                            )}
                            options={filteredMonthOptions}
                            components={animatedComponents}
                            className='w-100 select-report-custom'
                            placeholder={formatMessage({ defaultMessage: 'Tháng' })}
                            onChange={value => {
                                setMonth(value?.value)
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>
                                    {option.label}
                                </div>
                            }}
                        />
                    </div>
                </div>
                {dataPlan?.getFactPlanReport?.group_month_fields?.[0]?.plan_last_updated_at && <div className='row d-flex align-items-center'>
                    <div className='col-3 mb-5'></div>
                    <div className='col-9 px-0 mb-5'>
                        {TRIANGLE_ALERT_SVG} 
                        <span className='text-warning'>{`Tháng ${month} đã có kế hoạch`}</span>
                    </div>
                </div>}
                <div className='row d-flex align-items-center'>
                    <div className='col-3 mb-5'>{formatMessage({defaultMessage:'Tải excel mẫu'})}</div>
                    <div className='col-9 px-0 mb-5'>
                        <button
                            type="button"
                            onClick={async () => {
                                let name = dataTemplate?.getFactPlanReportTemplate?.link?.split("/file/") || []
                                saveAs(dataTemplate?.getFactPlanReportTemplate?.link, `Maukehoach_T${month}_${currentStore?.channel == 'tiktok' ? 'tiktok' : 'other'}`);
                            }}
                            className="btn btn-primary btn-elevate mr-3"
                            // style={{ color: '#ff5629', borderColor: '#ff5629', background: '#ffffff' }}
                            disabled={!dataTemplate?.getFactPlanReportTemplate?.success}
                        >
                            {`Mẫu kế hoạch tháng ${month}`}
                        </button>
                        {!loadingDataTemplate && !dataTemplate?.getFactPlanReportTemplate?.success && <span style={{ color: 'red' }} >{dataTemplate?.getFactPlanReportTemplate?.message}</span>}
                    </div>
                </div>
                <div className='row'>
                    <div className='col-3'> {formatMessage({defaultMessage:'Tải lên tập tin'})}  <span className='text-danger'>*</span></div>
                    <div className='col-9 d-flex align-items-center justify-content-center' style={{
                        height: 150,
                        padding: '16px, 0px, 16px, 0px',
                        border: '1px solid rgba(0, 0, 0, 0.2)',
                        borderRadius: 5
                    }}>
                        <input
                            accept=".xlsx, .xls"
                            style={{ display: 'none' }}
                            ref={inputRef}
                            type="file"
                            onChange={handleFileChange}
                        />
                        <div className='text-center'>
                            {loading && <span className="spinner "></span>}

                            {(!linkFile && !loading) && <>
                                <div
                                    role="button"
                                    onClick={async () => {
                                        inputRef.current.click();
                                    }}
                                >
                                    <SVG
                                        src={toAbsoluteUrl("/media/svg/icon.svg")}
                                        className="h-75 align-self-end mb-5"
                                    ></SVG>
                                </div>
                                <b className='fs-16 mb-2'>Click or drag file to this area to upload</b>
                                <div className='text-secondary-custom fs-14'>{formatMessage({defaultMessage:'File dưới 2MB, định dạng xlsx'})}</div>
                            </>}

                            {
                                linkFile && <>
                                    <i class="fas fa-file-excel mb-4" style={
                                        {
                                            color: 'green',
                                            fontSize: 70
                                        }
                                    }></i>
                                    <p className='text-secondary-custom fs-14'>{fileName}</p>
                                </>
                            }
                        </div>
                    </div>
                    <div className='col-3'></div>
                    <div className='col-9 px-0 mt-3'>
                        <div className='text-secondary-custom fs-14'>{formatMessage({defaultMessage:'File nhập có dung lượng tối đa 2MB và 500 bản ghi'})}</div>
                    </div>


                </div>
                {
                    <LoadingDialog show={loadingSubmit} />
                }
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <div className="form-group">
                    <button
                        type="button"
                        onClick={resetData}
                        className="btn btn-secondary mr-5"
                        style={{ width: 100 }}
                    >
                        {formatMessage({defaultMessage:'Huỷ'})}
                    </button>
                    <button
                        type="button"
                        onClick={importFile}
                        className="btn btn-primary btn-elevate mr-3"
                        style={{ width: 100 }}
                        disabled={!linkFile}
                    >
                        {formatMessage({defaultMessage:'Đồng ý'})}
                    </button>
                </div>
            </Modal.Footer>
        </Modal >
    )
};

export default memo(ImportFileDialog);