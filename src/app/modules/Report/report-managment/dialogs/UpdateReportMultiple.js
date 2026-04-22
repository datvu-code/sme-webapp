import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useToasts } from 'react-toast-notifications';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import LoadingDialog from '../../../Finance/manager-cost-price/dialog/LoadingDialog';
import { formatNumberToCurrency } from '../../../../../utils';
import { useIntl } from "react-intl";
import dayjs from 'dayjs';
import makeAnimated from 'react-select/animated';
import { Field, Formik } from 'formik';
import query_getFactPlanReport from '../../../../../graphql/query_getFactPlanReport';
import Table from 'rc-table';
import { InputVertical } from '../../../../../_metronic/_partials/controls';
import * as Yup from 'yup';
import mutate_vrUpsertFactPlanReportManual from '../../../../../graphql/mutate_vrUpsertFactPlanReportManual';

const animatedComponents = makeAnimated();

const currentYear = dayjs().year();
const currentMonth = dayjs().month();

const UpdateReportMultiple = ({
    updateReport,
    onHide,
    variables,
    month,
    currentStore,
    year
}) => {
    const {formatMessage} = useIntl()
    const [loadingSubmit, setLoadingSubmit] = useState(false)
    const {addToast} = useToasts()
    console.log(variables)

    const resetData = () => {
        onHide();
    }

    const [vrUpsertFactPlanReportManual, {loading: loadingVrUpsertFactPlanReportManual}] = useMutation(mutate_vrUpsertFactPlanReportManual, {
        refetchQueries: ['getFactPlanReport']
    })

    const {data: dataPlan, loading: loadingDataPlan} = useQuery(query_getFactPlanReport, {
        variables: variables,
        fetchPolicy: 'cache-and-network',
        skip: !variables
    })

    const editableFields = useMemo(() => {
        if(!dataPlan?.getFactPlanReport?.field_manual) return []
        return dataPlan?.getFactPlanReport?.field_manual
    }, [dataPlan])

    const dataTradingReportOverview = useMemo(
        () => {
            const flatData = dataPlan?.getFactPlanReport?.group_fields.reduce((acc, group) => {
                if (group.fields) {
                    const fields = group.fields.map(({ code, name }) => ({ code, name, group_name: group?.group_name }));
                    acc.push(...fields);
                }
                return acc;
            }, []);
    
            // Reverse the flatData array to take the second occurrence of duplicates
            const reversedFlatData = flatData.reverse();
    
            const uniqueData = reversedFlatData.reduce((acc, field) => {
                if (!acc.some(item => item.code === field.code)) {
                    acc.push(field);
                }
                return acc;
            }, []);
    
            const dataTable = uniqueData
                ?.filter(field => editableFields?.includes(field?.code))
                ?.sort((a, b) => editableFields.indexOf(a.code) - editableFields.indexOf(b.code));
    
            return dataTable;
        }, [dataPlan, editableFields]
    );

    const dataWeek = useMemo(() => {
        if(!dataPlan?.getFactPlanReport?.group_week_fields) return []
        return dataPlan?.getFactPlanReport?.group_week_fields
    }, [dataPlan])

    const columns = [
        {
            title: 'Hạng mục',
            dataIndex: 'title',
            key: 'title',
            align: 'left',
            width: 150,
            render(item, record, index) {
                console.log(record)
                        return <div className='d-flex justify-content-between w-100'>
                            <strong className='pt-2 pb-2 pl-4'>{record?.group_name}</strong>
                        </div>;
                    
            },
            fixed: 'left'
        },
        {
            title: 'Chỉ số',
            dataIndex: 'title',
            key: 'title',
            align: 'left',
            width: 250,
            render(item, record, index) {
                console.log(record)
                        return <div className='d-flex justify-content-between w-100'>
                            <strong className='pt-2 pb-2 pl-4'>{record?.name}</strong>
                        </div>;
                    
            },
            fixed: 'left'
        },
        ...(dataWeek?.map(week => {
            return {
                title: <div className='d-flex'>
                    <span className='mx-auto'>{`${week?.name || ''} (${dayjs(week?.from_date).format('DD/MM')} - ${dayjs(week?.to_date).format('DD/MM')})`}</span>
                </div>,
                key: 'month',
                align: 'center',
                render: (item, record, index) => {
                    const dataRow = week?.week_fields?.find(item => item?.code == record?.code)
                    return <div className='d-flex justify-content-between w-100'>
                        <div className='d-flex flex-column p-4' style={{maxWidth: 200}}>
                            <Field
                                name={`${week?.dim_report_date_id}-${record?.code}`}
                                component={InputVertical}
                                type='number'
                                placeholder={formatMessage({ defaultMessage: 'Nhập giá trị' })}
                                label={""}
                                required
                                decimalScale={2}
                                customFeedbackLabel={' '}
                                style={{textAlign: 'right'}}
                            />
                            {/* <strong className='pt-2 pb-2 pl-4 pr-2'>{typeof dataRow?.result == 'number' ? `${formatNumberToCurrency(dataRow?.result)}` : '--'}</strong> */}
                        </div>
                    </div>;
                }
            }
        }))
    ];

    const initialValues = useMemo(() => {
        const init = {}
        dataTradingReportOverview?.forEach(field => {
            dataWeek?.forEach(week => {
                const data = week?.week_fields?.find(item => item?.code == field?.code)
                init[`${week?.dim_report_date_id}-${field?.code}`] = data?.result
            })
        });
        return init
    }, [dataWeek,dataTradingReportOverview])
    const validateSchema = useMemo(() => {
        // Create the schema for each field dynamically
        const validationFields = dataTradingReportOverview?.reduce((acc, field) => {
            dataWeek?.forEach(week => {
                const fieldKey = `${week?.dim_report_date_id}-${field?.code}`;
                acc[fieldKey] = Yup.number()
                    .nullable()
                    .transform((value, originalValue) => {
                        return originalValue === "--" || originalValue === '' ? null : value;
                    })
                    .min(0, 'Giá trị nhập không phải số thập phân trong khoảng từ 0 đến 10.000.000.000')
                    .max(10000000000, 'Giá trị nhập không phải số thập phân trong khoảng từ 0 đến 10.000.000.000');
            });
            return acc;
        }, {});
    
        return Yup.object().shape(validationFields);
    }, [dataWeek, dataTradingReportOverview]);
    return (
        <Formik
            initialValues={initialValues}
            validationSchema={validateSchema}
            enableReinitialize
        >
            {({
                handleSubmit,
                values,
                validateForm,
                resetForm,
                setFieldValue,
                errors,
            }) => {
                return (
                <Modal
                    size="xl"
                    show={!!updateReport}
                    aria-labelledby="example-modal-sizes-title-sm"
                    dialogClassName="modal-show-connect-product"
                    centered
                    onHide={resetData}
                    backdrop={true}
                >
                    <Modal.Header closeButton={true}>
                        <Modal.Title>
                            {formatMessage({defaultMessage:'Thêm kế hoạch thực hiện'})}
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="overlay overlay-block cursor-default px-10 pb-15">
                        <div className='row d-flex justify-content-between align-items-center mb-8 mx-0'>
                            <div>
                                <strong className='mr-4'>{formatMessage({defaultMessage: 'Gian hàng: '})}</strong>
                                <strong className='text-primary'>{!!currentStore.logo && <img src={currentStore.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                {currentStore.label}</strong>
                            </div>
                            <div>
                                <strong className='mr-4'>{formatMessage({defaultMessage: 'Mốc thời gian: '})}</strong>
                                <strong className='text-primary'>{`Tháng ${month} năm ${year}`}</strong>
                            </div>
                        </div>
                        <div style={{ position: 'relative' }}>
                            {loadingDataPlan && <div style={{ position: 'absolute', top: '20%', left: '50%', zIndex: 99 }}>
                                <span className="spinner spinner-primary" />
                            </div>}
                            {!loadingDataPlan && <Table
                                style={loadingDataPlan ? { opacity: 0.4 } : {}}
                                className="upbase-table report-management-table"
                                columns={columns}
                                data={dataTradingReportOverview}
                                tableLayout="auto"
                                emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                    <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                    <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}</span>
                                </div>}
                                sticky={{
                                    offsetHeader: 0,
                                }}
                                scroll={{ x: 'max-content' }} 
                            />}
                        </div>
                        
                    </Modal.Body>
                    <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                        <div className="form-group">
                            <button
                                type="button"
                                disabled={loadingVrUpsertFactPlanReportManual}
                                onClick={resetData}
                                className="btn btn-secondary mr-5"
                                style={{ width: 100 }}
                            >
                                {formatMessage({defaultMessage:'Huỷ'})}
                            </button>
                            <button
                                type="button"
                                disabled={loadingVrUpsertFactPlanReportManual}
                                onClick={async () => {
                                    let error = await validateForm();

                                    if (Object.keys(error).length > 0) {
                                        handleSubmit();
                                        return;
                                    } else {
                                        let fields = []
                                        dataTradingReportOverview?.forEach(field => {
                                            dataWeek?.forEach(week => {
                                                fields?.push({
                                                    code: field?.code,
                                                    dim_report_date_id: week?.dim_report_date_id,
                                                    value: values?.[`${week?.dim_report_date_id}-${field?.code}`] || values?.[`${week?.dim_report_date_id}-${field?.code}`] == '0' ? values?.[`${week?.dim_report_date_id}-${field?.code}`] : null
                                                })
                                            })
                                        });
                                        let {data} = await vrUpsertFactPlanReportManual({
                                            variables: {
                                                fields: fields,
                                                store_id: +currentStore?.value
                                            }
                                        })
                                        if(data?.vrUpsertFactPlanReportManual?.success) {
                                            addToast(formatMessage({defaultMessage: 'Cập nhật báo cáo thành công'}), {appearance: 'success'})
                                            resetData()
                                        } else {
                                            addToast(data?.vrUpsertFactPlanReportManual?.message || formatMessage({defaultMessage: 'Cập nhật báo cáo thất bại'}), {appearance: 'error'})
                                        }
                                    }
                                }}
                                className="btn btn-primary btn-elevate mr-3"
                                style={{ width: 100 }}
                            >
                                {formatMessage({defaultMessage:'Lưu lại'})}
                            </button>
                        </div>
                    </Modal.Footer>
                </Modal >
                )
            }}
        </Formik>
    )
};

export default memo(UpdateReportMultiple);