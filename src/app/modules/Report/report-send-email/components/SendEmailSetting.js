import React, { memo, useState, useCallback, useMemo } from 'react';
import {
    Card,
    CardBody,
    CardHeader,
    CardHeaderTitle,
    InputVertical,
    Checkbox,
    CardFooter
} from "../../../../../_metronic/_partials/controls";
import _ from 'lodash';
import queryString from 'querystring';
import { useLocation, useHistory } from "react-router-dom";
import { useIntl, FormattedMessage } from 'react-intl';
import dayjs from 'dayjs';
import { Field, Formik } from 'formik';
import { REPORT_OPTIONS } from '../../report-managment/ReportManagementUIHelper';
import makeAnimated from 'react-select/animated';
import Select from "react-select";
import query_dimReportDateOption from '../../../../../graphql/query_dimReportDateOption';
import { useQuery } from '@apollo/client';
import query_getFactPlanReport from '../../../../../graphql/query_getFactPlanReport';
import * as Yup from 'yup';
import PreviewEmailDialog from './PreviewEmailDialog';
import query_sc_stores_basic from '../../../../../graphql/query_sc_stores_basic';
import { RouterPrompt } from '../../../../../components/RouterPrompt';
import ModalConfirmClose from './ModalConfirmClose';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import query_vrGetWeekOfMonthOption from '../../../../../graphql/query_vrGetWeekOfMonthOption';
import zIndex from '@material-ui/core/styles/zIndex';

const animatedComponents = makeAnimated();

function arraysAreEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) {
      return false;
    }
    return arr1.every((element, index) => element === arr2[index]);
}

const DEFAULT_LIST_CATE = ['Chỉ số chung', 'Cơ cấu doanh thu', 'Cơ cấu chi phí']

export default memo(() => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const [timeType, setTimeType] = useState(1)
    const [currentWeek, setCurrentWeek] = useState(null)
    const [showPreview, setShowPreview] = useState(false)
    const [showConfirmClose, setShowConfirmClose] = useState(false)
    const [listCategory, setListCategory] = useState(DEFAULT_LIST_CATE)
    const [isLocked, setIsLocked] = useState('locked')

    const { data: dataMonthYear, loading: loadingDataMonthYear } = useQuery(query_dimReportDateOption, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order',
            context_channel: 'order'
        },
        fetchPolicy: 'cache-and-network'
    });

    const year = useMemo(() => {
        if(params?.year) {
            return +params?.year
        }
        return null
    }, [params?.year])

    const month = useMemo(() => {
        if(params?.month) {
            return +params?.month
        }
        return null
    }, [params?.month])

    const store = useMemo(() => {
        if(params?.store) {
            return +params?.store
        }

        return null
    }, [params?.store]);

    const currentStore = useMemo(() => {
        if (!store || !dataStore) return null
        let _options = dataStore?.sc_stores?.map(_store => {
            let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
            return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
        }) || [];

        let _current = _options.find(_store => !!_store?.value && store == _store.value)
        return _current
    }, [dataStore, store])


    const fact_plan_report_id = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            return dataMonthYear?.dimReportDateOption?.options?.find(item => item?.year == year && item?.month == month)?.id
        }
        return null
    }, [dataMonthYear, loadingDataMonthYear, year, month])

    const variables = useMemo(() => {
        return {
            fact_plan_report_id, store_id: store
        }
    }, [fact_plan_report_id, store])

    const {data: dataPlan, loading: laodingDataPlan} = useQuery(query_getFactPlanReport, {
        variables: variables,
        fetchPolicy: 'cache-and-network',
        skip: !fact_plan_report_id || !store
    })

    const {data: vrGetWeekOfMonthOption, loading: loadingVrGetWeekOfMonthOption} = useQuery(query_vrGetWeekOfMonthOption, {
        variables: {
            dim_report_date_id: fact_plan_report_id
        },
        fetchPolicy: 'network-only',
        skip: !fact_plan_report_id,
        onCompleted: (data) => {
            const options = data?.vrGetWeekOfMonthOption?.options;
            if (options && options.length > 0) {
                setCurrentWeek(options[options.length - 1]?.id);
            }
        }
    })

    const weekOptions = useMemo(() => {
        if (timeType == 2 || !vrGetWeekOfMonthOption || loadingVrGetWeekOfMonthOption) {
            return []
        } 
        return vrGetWeekOfMonthOption?.vrGetWeekOfMonthOption?.options?.map(opt => ({
            label: opt?.name,
            value: opt?.id
        }))
    }, [vrGetWeekOfMonthOption])


    const optionCategory = useMemo(() => {
        if(!dataPlan?.getFactPlanReport || !dataPlan?.getFactPlanReport?.group_fields?.length) return []
        setListCategory(dataPlan?.getFactPlanReport?.group_fields?.filter(field => field?.group_name != 'Hạng mục triển khai')?.map(item => item?.group_name))
        return dataPlan?.getFactPlanReport?.group_fields?.filter(field => field?.group_name != 'Hạng mục triển khai')?.map(item => ({
            label: item?.group_name,
            value: item?.group_name
        }))
    }, [dataPlan])

    const validateSchema = useMemo(() => {
        let validate = []

        validate[`chart-name`] = Yup.string()
            .max(255, formatMessage({ defaultMessage: "Nhập tối đa 255 ký tự." }))
        validate[`category-name`] = Yup.string()
            .max(255, formatMessage({ defaultMessage: "Nhập tối đa 255 ký tự." }))
        validate[`rate-name`] = Yup.string()
            .max(255, formatMessage({ defaultMessage: "Nhập tối đa 255 ký tự." }))
        validate[`row_add_num`] = Yup.number()
            .nullable()
            .min(0, formatMessage({ defaultMessage: 'Số dòng tối thiểu là 0'}))
            .max(5, formatMessage({ defaultMessage: 'Số dòng tối đa là 5'}))

        
       return Yup.object().shape(validate);
    }, [])


    return (<>
        {showConfirmClose && <ModalConfirmClose 
            show={showConfirmClose}
            onHide={() => setShowConfirmClose(false)}
            onConfirm={() => {
                let queryParams= {store: store, month: month, year: year, tab: 'report'}
                history.push(`/report/managment?${queryString.stringify(queryParams)}`)
            }}
        />}
        <Formik
            validationSchema={validateSchema}
            enableReinitialize
            initialValues={{
                row_add_num: 0
            }}
            >
            {({ values, setFieldValue, handleSubmit, errors, handleBlur, validateForm }) => {
                return <Card>
                <CardHeader>
                    <div className='d-flex align-items-center' style={{fontSize: 16, fontWeight: 600}}>{formatMessage({defaultMessage: 'Cấu hình thông tin gửi'})}</div>
                </CardHeader>
                {!!showPreview && <PreviewEmailDialog 
                    show={showPreview} 
                    onHide={() => setShowPreview(false)} 
                    store={store} 
                    fact_plan_report_id={fact_plan_report_id}
                    listCategory={listCategory}
                    timeType={timeType}
                    currentWeek={currentWeek}
                    chartName={values[`chart-name`] || ''}
                    categoryName={values[`category-name`] || ''}
                    rateName={values[`rate-name`] || ''}
                    rowNum={values[`row_add_num`] || 0}
                    isLocked={isLocked == 'locked' ? 1 : 0}
                />}
                <CardBody> 
                    <Card className='py-4'>
                        <div className='row ml-4 mb-4'>
                            <strong>{formatMessage({defaultMessage: 'Mốc thời gian: '})}</strong>
                            <strong className='text-primary ml-2'>{`Tháng ${month} năm ${year}`}</strong>
                            <strong className='mx-4'>{formatMessage({defaultMessage: 'Gian hàng: '})}</strong>
                            {!loadingStore ? <>
                                {!!currentStore?.logo && <img src={currentStore.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                <span>{currentStore?.label}</span>
                            </> : <span className="spinner spinner-primary" />}
                        </div>   
                        <div className='row mt-2 ml-4 d-flex align-items-center justify-content-center'>
                            <div className='col-3'>
                                <strong>{formatMessage({defaultMessage: 'Chọn mốc thời gian'})}</strong>
                            </div>
                            <div className='col-5'>
                                <Select
                                    value={REPORT_OPTIONS?.find(
                                        opt => {
                                            return opt?.value == timeType
                                        }
                                    )}
                                    options={REPORT_OPTIONS}
                                    components={animatedComponents}
                                    className='w-100 select-report-custom'
                                    style={{ zIndex: 10}}
                                    placeholder={formatMessage({ defaultMessage: 'Chọn mốc thời gian' })}
                                    onChange={value => {            
                                        setTimeType(value?.value)
                                    }}
                                    formatOptionLabel={(option, labelMeta) => {
                                        return <div>
                                            {option.label}
                                        </div>
                                    }}
                                />
                            </div>
                        </div>
                        {timeType == 1 && <div className='row mt-2 ml-4 d-flex align-items-center justify-content-center'>
                            <div className='col-3'>
                                <strong>{formatMessage({defaultMessage: 'Chọn thời gian'})}</strong>
                            </div>
                            <div className='col-5'>
                                <Select
                                    value={weekOptions?.find(
                                        opt => {
                                            return opt?.value == currentWeek
                                        }
                                    )}
                                    options={weekOptions}
                                    components={animatedComponents}
                                    className='w-100'
                                    placeholder={formatMessage({ defaultMessage: 'Chọn thời gian' })}
                                    onChange={value => {            
                                        setCurrentWeek(value?.value)
                                    }}
                                    formatOptionLabel={(option, labelMeta) => {
                                        return <div>
                                            {option.label}
                                        </div>
                                    }}
                                />
                            </div>
                        </div>}
                    </Card>  
                    <Card className='pb-4'>
                        <div className='row mt-4 ml-4' style={{fontSize: 16, fontWeight: 600}}>{formatMessage({defaultMessage: 'Biểu đồ xu hướng'})}</div>
                        <div className='row mt-2 ml-4 d-flex align-items-center justify-content-center'>
                            <div className='col-3'>
                                <strong>{formatMessage({defaultMessage: 'Tiêu đề danh mục'})}</strong>
                            </div>
                            <div className='col-5'>
                                <Field name={`chart-name`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập tiêu đề danh mục" })}
                                    label={""}
                                    customFeedbackLabel={" "}
                                    cols={["col-0", "col-12"]}
                                    countChar
                                    rows={3}
                                    maxChar={"255"} 
                                />
                            </div>
                        </div>
                        
                    </Card>
                    <Card className='pb-4'>
                        <div className='row mt-4 ml-4' style={{fontSize: 16, fontWeight: 600}}>{formatMessage({defaultMessage: 'Bảng chỉ số'})}</div>
                        <div className='row mt-2 ml-4 d-flex align-items-center justify-content-center'>
                            <div className='col-3'>
                                <strong>{formatMessage({defaultMessage: 'Tiêu đề danh mục'})}</strong>
                            </div>
                            <div className='col-5'>
                                <Field name={`category-name`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập tiêu đề danh mục" })}
                                    label={""}
                                    customFeedbackLabel={" "}
                                    cols={["col-0", "col-12"]}
                                    countChar
                                    rows={3}
                                    maxChar={"255"} 
                                />
                            </div>
                        </div>
                        <div className='row mt-2 ml-4 d-flex align-items-center justify-content-center'>
                            <div className='col-3 d-flex align-items-center'>
                                <strong>{formatMessage({defaultMessage: 'Nhóm chỉ số'})}</strong>

                                <OverlayTrigger
                                    placement='bottom'
                                    overlay={
                                        <Tooltip>
                                            <span>
                                                {formatMessage({defaultMessage: 'Chọn danh mục cần thêm vào bảng báo cáo'})}
                                            </span>
                                        </Tooltip>
                                    }
                                >
                                    <i className="fas fa-info-circle ml-2"></i>
                                </OverlayTrigger>
                            </div>
                            <div className='col-5 d-flex' style={{flexWrap: 'wrap', gap: 8}}>
                                {optionCategory?.map(option => {
                                    return <div className="d-flex align-items-center mr-2">
                                        <Checkbox
                                            size="checkbox-md"
                                            inputProps={{
                                                "aria-label": "checkbox",
                                            }}
                                            title={option?.label}
                                            isSelected={listCategory?.includes(option?.value)}
                                            onChange={(e) => {
                                                if(listCategory?.includes(option?.value)) {
                                                    setListCategory(listCategory?.filter(opt => opt != option?.value))
                                                } else {
                                                    setListCategory([...listCategory, option?.value])
                                                }
                                            }}
                                        />
                                    </div>
                                })}
                            </div>
                        </div>
                        <div className='row mt-2 ml-4 d-flex align-items-center justify-content-center'>
                            <div className='col-3'><strong>{formatMessage({defaultMessage: 'Mốc giá trị của NMV nhà bán'})}</strong></div>
                            <div className="radio-inline col-5">
                                {
                                    [
                                        {
                                            value: 'locked',
                                            label: formatMessage({ defaultMessage: 'Theo NVM nhà bán đã chốt' })
                                        },
                                        {
                                            value: "current",
                                            label: formatMessage({ defaultMessage: 'Theo NMV nhà bán hiện tại' })
                                        },
                                    ].map(_op => {
                                        return (
                                            <label key={`op-${_op.value}`} className="radio">
                                                <input type="radio" onChange={(e) => {
                                                    setIsLocked(e.target.value)
                                                }} value={_op.value} checked={isLocked == _op.value} />
                                                <span></span>
                                                {_op.label}
                                            </label>
                                        )
                                    })
                                }
                            </div>
                        </div>
                        <div className='row mt-2 ml-4 d-flex align-items-center justify-content-center'>
                            <div className='col-3'>
                                <strong>{formatMessage({defaultMessage: 'Số dòng cần bổ sung'})}</strong>
                            </div>
                            <div className='col-5'>
                                <Field name={`row_add_num`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập số dòng cần thêm" })}
                                    label={""}
                                    customFeedbackLabel={" "}
                                    cols={["col-0", "col-12"]}
                                    rows={3}
                                    type='number'
                                />
                            </div>
                        </div>
                    </Card>       
                    <Card className='pb-4'>          
                        <div className='row mt-4 ml-4' style={{fontSize: 16, fontWeight: 600}}>{formatMessage({defaultMessage: 'Đánh giá thực hiện'})}</div>
                        <div className='row mt-2 ml-4 d-flex align-items-center justify-content-center'>
                            <div className='col-3'>
                                <strong>{formatMessage({defaultMessage: 'Tiêu đề danh mục'})}</strong>
                            </div>
                            <div className='col-5'>
                                <Field name={`rate-name`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập tiêu đề danh mục" })}
                                    label={""}
                                    customFeedbackLabel={" "}
                                    cols={["col-0", "col-12"]}
                                    countChar
                                    rows={3}
                                    maxChar={"255"} 
                                />
                            </div>
                        </div>
                    </Card>   
                </CardBody>
                <CardFooter>
                    <div className="form-group d-flex justify-content-end">
                        <button onClick={() => {
                            let chartName = values[`chart-name`]
                            let categoryName = values[`category-name`]
                            let rateName = values[`rate-name`]
                            if(timeType == 1 && currentWeek == weekOptions[weekOptions?.length - 1]?.value
                                && arraysAreEqual(listCategory, DEFAULT_LIST_CATE)
                                && !categoryName && !chartName && !rateName
                            ) {
                                let queryParams= {store: store, month: month, year: year, tab: 'report'}
                                history.push(`/report/managment?${queryString.stringify(queryParams)}`)
                            } else {
                                setShowConfirmClose(true)
                            }
                        }} type="button" className="btn btn-light btn-elevate mr-3" style={{ width: 100, background: 'gray', color: 'white' }}>
                            {formatMessage({ defaultMessage: "Hủy" })}
                        </button>
                        <button
                            onClick={async () => {
                                try {
                                    let error = await validateForm();
                                    if (error && Object.keys(error)?.length > 0) {
                                        handleSubmit();
                                        return;
                                    } else {
                                        setShowPreview(true)
                                    }
                                } catch (e) {
                                    console.log(e)
                                }
                            }} type="button" className="btn btn-primary mr-3" style={{ width: 100 }} >
                            {formatMessage({defaultMessage: 'Xem trước'})}
                        </button>
                    </div>
                </CardFooter>
            </Card>}}
        </Formik> 
        </> 
    )
});