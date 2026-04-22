import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useIntl } from 'react-intl';
import { v4 as uuidv4 } from 'uuid';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { Modal } from 'react-bootstrap'
import { Field, Formik, useFormikContext } from 'formik';
import { TextArea, Input, InputVertical } from '../../../../../_metronic/_partials/controls'
import * as Yup from 'yup'
import { useMutation, useQuery } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import query_vrGetOperationAnalysis from '../../../../../graphql/query_vrGetOperationAnalysis';
import mutate_vrUpsertOperationAnalysis from '../../../../../graphql/mutate_vrUpsertOperationAnalysis';
import mutate_vrDeleteOperationAnalysis from '../../../../../graphql/mutate_vrDeleteOperationAnalysis';
import ModalConfirm from './ModalConfirm';
import ModalConfirmClose from './ModalConfirmClose';

const AddNoteDialog = ({ onHide, show, fact_plan_report_id, store_id, month }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts()
    const [initialValues, setInitialValues] = useState({});
    const [initValidate, setInitValidate] = useState({})
    const [listTemplate, setListTemplate] = useState([])
    const [showConfirm, setShowConfirm] = useState(false)
    const [showConfirmClose, setShowConfirmClose] = useState(false)
    const [currentId, setCurrentId] = useState(null)

    const bottomEl = useRef(null);

    const {data: vrGetOperationAnalysis, loading: loadingVrGetOperationAnalysis} = useQuery(query_vrGetOperationAnalysis, {
            variables: {
                dim_report_date_id: fact_plan_report_id,
                store_id
            },
            fetchPolicy: 'cache-and-network',
    })

    console.log(vrGetOperationAnalysis)
    //Mutation 
    const [vrUpsertOperationAnalysis, {loading: loadingVrUpsertOperationAnalysis}] = useMutation(mutate_vrUpsertOperationAnalysis, {
        awaitRefetchQueries: true,
        refetchQueries: ['vrGetOperationAnalysis', 'getFactPlanReport']
    })

    const [vrDeleteOperationAnalysis, {loadingVrDeleteOperationAnalysis}] = useMutation(mutate_vrDeleteOperationAnalysis, {
        awaitRefetchQueries: true,
        refetchQueries: ['vrGetOperationAnalysis', 'getFactPlanReport']
    })

    useMemo(() => {
        if(!vrGetOperationAnalysis?.vrGetOperationAnalysis) return 
        if(!!vrGetOperationAnalysis?.vrGetOperationAnalysis && !vrGetOperationAnalysis?.vrGetOperationAnalysis?.data?.length) {
            setListTemplate([
                { 
                    id: null,
                    mock_id: uuidv4(),
                    name: 'Tổng quan',
                    solution: '',
                    perform_action: '',
                    backlog_issues: '',
                    next_plan: ''
                },
                { 
                    id: null,
                    mock_id: uuidv4(),
                    name: 'Ads',
                    solution: '',
                    perform_action: '',
                    backlog_issues: '',
                    next_plan: ''
                },
                { 
                    id: null,
                    mock_id: uuidv4(),
                    name: 'Livestream',
                    solution: '',
                    perform_action: '',
                    backlog_issues: '',
                    next_plan: ''
                },
                { 
                    id: null,
                    mock_id: uuidv4(),
                    name: 'CTKM',
                    solution: '',
                    perform_action: '',
                    backlog_issues: '',
                    next_plan: ''
                },
                { 
                    id: null,
                    mock_id: uuidv4(),
                    name: 'Chỉ số vận hành',
                    solution: '',
                    perform_action: '',
                    backlog_issues: '',
                    next_plan: ''
                }
            ])
        } else {
            setListTemplate(vrGetOperationAnalysis?.vrGetOperationAnalysis?.data?.map(item => {
                return { 
                    ...item,
                    mock_id: uuidv4(),
                }
            }))
        }
    }, [vrGetOperationAnalysis])

    useMemo(() => {
        let validate = []
        let initValue = []

        let schema = (listTemplate || [])?.forEach((item, index) => {
            validate[`item-template-${item?.mock_id}-solution`] = Yup.string()
                .max(1000, formatMessage({ defaultMessage: "Nhập tối đa 1000 ký tự." }))
            validate[`item-template-${item?.mock_id}-name`] = Yup.string()
                .required(formatMessage({ defaultMessage: 'Vui lòng nhập tên danh mục' }))
                .max(225, formatMessage({ defaultMessage: "Nhập tối đa 225 ký tự." }))
            validate[`item-template-${item?.mock_id}-action`] = Yup.string()
                .max(1000, formatMessage({ defaultMessage: "Nhập tối đa 1000 ký tự." }))
            validate[`item-template-${item?.mock_id}-problem`] = Yup.string()
                .max(1000, formatMessage({ defaultMessage: "Nhập tối đa 1000 ký tự." }))
            validate[`item-template-${item?.mock_id}-plan`] = Yup.string()
                .max(1000, formatMessage({ defaultMessage: "Nhập tối đa 1000 ký tự." }))
                
            initValue[`item-template-${item?.mock_id}-name`] = item?.name || ''
            initValue[`item-template-${item?.mock_id}-solution`] = item?.solution || ''
            initValue[`item-template-${item?.mock_id}-action`] = item?.perform_action || ''
            initValue[`item-template-${item?.mock_id}-plan`] = item?.next_plan || ''
            initValue[`item-template-${item?.mock_id}-problem`] = item?.backlog_issues || ''
        })

        setInitialValues(prev => ({
            ...prev,
            ...initValue,
        }));
        setInitValidate(Yup.object().shape(validate));
    }, [listTemplate])

    // const [saveReplyTemplateMutate, { loading }] = useMutation(mutate_scSaveReplyTemplate,
    //     { awaitRefetchQueries: true, refetchQueries: ['scGetAutoReplyTemplate'] }
    // );

    return (
        <div>
            {!!showConfirm && currentId && <ModalConfirm 
                show={showConfirm} 
                title={formatMessage({defaultMessage: "Hệ thống sẽ xoá vĩnh viễn đánh giá này khỏi danh sách đánh giá. Bạn có đồng ý tiếp tục xóa?"})}
                onHide={() => {
                    setShowConfirm(false)
                    setCurrentId(null)
                }} 
                onConfirm={async () => {
                    let {data} = await vrDeleteOperationAnalysis({
                        variables: {
                            dim_report_date_id: fact_plan_report_id,
                            store_id,
                            id: +currentId
                        }
                    })
                    if(data?.vrDeleteOperationAnalysis?.success) {
                        setShowConfirm(false)
                        setCurrentId(null)
                        addToast(formatMessage({defaultMessage: "Xóa đánh giá thành công"}), {appearance: 'success'})
                    } else {
                        setShowConfirm(false)
                        setCurrentId(null)
                        addToast(data?.vrDeleteOperationAnalysis?.message || formatMessage({defaultMessage: "Xóa đánh giá thất bại"}), {appearance: 'error'})
                    }
                }}
            />}
            {!!showConfirmClose && <ModalConfirmClose 
                show={showConfirmClose} 
                onHide={() => {
                    setShowConfirmClose(false)
                }} 
                onConfirm={() => {
                    onHide()
                    setShowConfirmClose(false)
                }}
            />}
            <Formik initialValues={initialValues} validationSchema={initValidate}
                onSubmit={async (values) => {
                }}
                validateOnChange={false}
                enableReinitialize
            >
                {({ values, setFieldValue, handleSubmit, errors, handleBlur, validateForm }) => {
                    return (
                        <Modal onHide={() => { }} className={`overwriteModal preventScroll ${listTemplate?.length > 2 ? '' : 'overHeight'}`} show={show} aria-labelledby="example-modal-sizes-title-sm" dialogClassName="modal-show-connect-product" centered backdrop={true}>
                            <Modal.Header closeButton={false}>
                                <Modal.Title className='d-flex w-100 justify-content-center'>
                                    <strong>{`ĐÁNH GIÁ CÁC CÔNG VIỆC ĐÃ THỰC HIỆN ${vrGetOperationAnalysis?.vrGetOperationAnalysis?.this_plan?.toUpperCase() || 'Wn'} & KẾ HOẠCH ${vrGetOperationAnalysis?.vrGetOperationAnalysis?.next_plan?.toUpperCase() || 'Wn+1'}`}</strong>
                                </Modal.Title>
                            </Modal.Header>
                            <Modal.Body>
                                <div>
                                    <LoadingDialog show={loadingVrUpsertOperationAnalysis || loadingVrGetOperationAnalysis || loadingVrDeleteOperationAnalysis} />
                                    <div className='row mx-4 my-4'>
                                        <strong>{formatMessage({defaultMessage: 'Mốc thời gian: '})}</strong>
                                        <strong className='ml-4 text-primary'>Tháng {month}</strong>
                                    </div>
                                    <div ref={bottomEl}>
                                        <div className="d-flex align-items-center" style={{ border: '1px solid #d9d9d9', padding: '5px' }}>
                                            <div className='col-2 d-flex align-items-center justify-content-center'>
                                                <strong>{formatMessage({defaultMessage: 'Danh mục'})}</strong>
                                            </div>

                                            <div className='col-2 d-flex align-items-center justify-content-center'>
                                                <strong>{`Giải pháp hành động ${vrGetOperationAnalysis?.vrGetOperationAnalysis?.this_plan?.toLowerCase() || 'Wn'}`}</strong>
                                            </div>
                                            <div className='col-2 d-flex align-items-center justify-content-center'>
                                                <strong>{`Thực hiện hành động ${vrGetOperationAnalysis?.vrGetOperationAnalysis?.this_plan?.toLowerCase() || 'Wn'}`}</strong>
                                            </div>
                                            <div className='col-2 d-flex align-items-center justify-content-center'>
                                                <strong>{formatMessage({defaultMessage: 'Vấn đề tồn đọng'})}</strong>
                                            </div>
                                            <div className='col-3 d-flex align-items-center justify-content-center'>
                                                <strong>{`Kế hoạch hành động ${vrGetOperationAnalysis?.vrGetOperationAnalysis?.next_plan?.toLowerCase() || 'Wn+1'}`}</strong>
                                            </div>

                                            <div className='col-1 d-flex align-items-center justify-content-center'>
                                                <strong>{formatMessage({defaultMessage: 'Thao tác'})}</strong>
                                            </div>

                                        </div>
                                        {listTemplate?.map((row, index) => (
                                            <div className="d-flex align-items-center" style={{ border: '1px solid #d9d9d9', padding: '5px' }}>
                                                <div className='col-2 d-flex align-items-center justify-content-center'>
                                                    <Field name={`item-template-${row?.mock_id}-name`}
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập tên danh mục" })}
                                                        label={""}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        onChangeValue={(e) => {
                                                            let newListTemplate = listTemplate?.map(item => {
                                                                if(item?.mock_id == row?.mock_id) {
                                                                    return {
                                                                        ...item,
                                                                        name: e?.target?.value
                                                                    }
                                                                }
                                                                return item
                                                            })
                                                            setListTemplate(newListTemplate)
                                                        }}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        rows={3}
                                                        maxChar={"225"} />
                                                </div>

                                                <div className='col-2'>
                                                    <Field name={`item-template-${row?.mock_id}-solution`}
                                                        component={TextArea}
                                                        onChanged={(e) => {
                                                            let newListTemplate = listTemplate?.map(item => {
                                                                if(item?.mock_id == row?.mock_id) {
                                                                    return {
                                                                        ...item,
                                                                        solution: e?.target?.value
                                                                    }
                                                                }
                                                                return item
                                                            })
                                                            setListTemplate(newListTemplate)
                                                        }}
                                                        style={{ borderRadius: '0px !important'}}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập giải pháp hành động" })}
                                                        label={""}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        rows={3}
                                                    />
                                                </div>
                                                <div className='col-2'>
                                                    <Field name={`item-template-${row?.mock_id}-action`}
                                                        component={TextArea}
                                                        onChanged={(e) => {
                                                            let newListTemplate = listTemplate?.map(item => {
                                                                if(item?.mock_id == row?.mock_id) {
                                                                    return {
                                                                        ...item,
                                                                        perform_action: e?.target?.value
                                                                    }
                                                                }
                                                                return item
                                                            })
                                                            setListTemplate(newListTemplate)
                                                        }}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập thực hiện hành động" })}
                                                        label={""}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        rows={3}
                                                    />
                                                </div>
                                                <div className='col-2'>
                                                    <Field name={`item-template-${row?.mock_id}-problem`}
                                                        component={TextArea}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập vấn đề tồn đọng" })}
                                                        onChanged={(e) => {
                                                            let newListTemplate = listTemplate?.map(item => {
                                                                if(item?.mock_id == row?.mock_id) {
                                                                    return {
                                                                        ...item,
                                                                        backlog_issues: e?.target?.value
                                                                    }
                                                                }
                                                                return item
                                                            })
                                                            setListTemplate(newListTemplate)
                                                        }}
                                                        label={""}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        rows={3}
                                                    />
                                                </div>
                                                <div className='col-3'>
                                                    <Field name={`item-template-${row?.mock_id}-plan`}
                                                        component={TextArea}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập kế hoạch hành động" })}
                                                        onChanged={(e) => {
                                                            let newListTemplate = listTemplate?.map(item => {
                                                                if(item?.mock_id == row?.mock_id) {
                                                                    return {
                                                                        ...item,
                                                                        next_plan: e?.target?.value
                                                                    }
                                                                }
                                                                return item
                                                            })
                                                            setListTemplate(newListTemplate)
                                                        }}
                                                        label={""}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        rows={3}
                                                    />
                                                </div>

                                                <div onClick={async() => {
                                                    delete errors[`item-template-${row?.mock_id}-name`, 
                                                        `item-template-${row?.mock_id}-solution`, 
                                                        `item-template-${row?.mock_id}-action`, 
                                                        `item-template-${row?.mock_id}-plan`, 
                                                        `item-template-${row?.mock_id}-problem`]
                                                    delete initValidate[`item-template-${row?.mock_id}-name`, 
                                                        `item-template-${row?.mock_id}-solution`, 
                                                        `item-template-${row?.mock_id}-action`, 
                                                        `item-template-${row?.mock_id}-plan`, 
                                                        `item-template-${row?.mock_id}-problem`]
                                                    delete initialValues[`item-template-${row?.mock_id}-name`, 
                                                        `item-template-${row?.mock_id}-solution`, 
                                                        `item-template-${row?.mock_id}-action`, 
                                                        `item-template-${row?.mock_id}-plan`, 
                                                        `item-template-${row?.mock_id}-problem`]
                                                    if(row?.id) {
                                                        setShowConfirm(true)
                                                        setCurrentId(row?.id)
                                                    } else {
                                                        const newTemplate = listTemplate?.filter(item => item?.mock_id !== row?.mock_id)
                                                        setListTemplate(newTemplate)
                                                    }

                                                }} style={{ cursor: 'pointer' }} className='col-1 d-flex align-items-center justify-content-center'>
                                                    <img src={toAbsoluteUrl("/media/svg/trash-red.svg")} alt='' />
                                                </div>

                                            </div>
                                        ))}
                                    </div>
                                    <div className="d-flex justify-content-between mt-4 mb-4">
                                        <div className='d-flex align-items-center'>
                                            <span className='mx-2'>Số lượng đánh giá {listTemplate?.length}/7</span>
                                            <button disabled={listTemplate?.length == 7}
                                                onClick={() => {
                                                    setListTemplate([...listTemplate, { 
                                                        id: null,
                                                        mock_id: uuidv4(),
                                                        name: '',
                                                        solution: '',
                                                        perform_action: '',
                                                        backlog_issues: '',
                                                        next_plan: ''
                                                    }])
                                                }} className='btn btn-primary d-flex align-items-center'>
                                                <img src={toAbsoluteUrl("/media/svg/plus-border.svg")} alt='' />
                                                <span className='mx-2'>Thêm mới</span>
                                            </button>

                                        </div>
                                    </div>
                                    <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10, marginTop: 50 }}>
                                        <div className="form-group">
                                            <button onClick={() => {setShowConfirmClose(true)}} type="button" className="btn btn-light btn-elevate mr-3" style={{ width: 100, background: 'gray', color: 'white' }}>
                                                {formatMessage({ defaultMessage: "Hủy" })}
                                            </button>
                                            <button disabled={
                                                !listTemplate?.length 
                                                || loadingVrUpsertOperationAnalysis 
                                                || loadingVrGetOperationAnalysis 
                                                || loadingVrDeleteOperationAnalysis
                                                || listTemplate?.every(row => {
                                                    return !values[`item-template-${row?.mock_id}-problem`] && !values[`item-template-${row?.mock_id}-action`] && !values[`item-template-${row?.mock_id}-solution`] && !values[`item-template-${row?.mock_id}-plan`]
                                                })
                                            }
                                                onClick={async () => {
                                                    try {
                                                        let error = await validateForm();
                                                        if (error && Object.keys(error)?.length > 0) {
                                                            handleSubmit();
                                                            return;
                                                        } else {
                                                            let {data} = await vrUpsertOperationAnalysis({
                                                                variables: {
                                                                    dim_report_date_id: fact_plan_report_id,
                                                                    store_id,
                                                                    rows: listTemplate?.map(item => ({
                                                                        backlog_issues: values[`item-template-${item?.mock_id}-problem`] || '',
                                                                        name: values[`item-template-${item?.mock_id}-name`] || '',
                                                                        perform_action: values[`item-template-${item?.mock_id}-action`] || '',
                                                                        solution: values[`item-template-${item?.mock_id}-solution`] || '',
                                                                        next_plan: values[`item-template-${item?.mock_id}-plan`] || '',
                                                                        ...(item?.id ? {id: item?.id} : {})
                                                                    }))
                                                                }
                                                            })
                                                            if(data?.vrUpsertOperationAnalysis?.success) {
                                                                addToast(formatMessage({defaultMessage: 'Thêm đánh giá thành công'}), {appearance:'success'})
                                                                onHide()
                                                            } else {
                                                                addToast(data?.vrUpsertOperationAnalysis?.message || formatMessage({defaultMessage: 'Thêm đánh giá thất bại'}), {appearance:'error'})
                                                            }
                                                        }
                                                    } catch (e) {
                                                        console.log(e)
                                                    }
                                                }} type="button" className="btn btn-primary mr-3" style={{ width: 100 }} >
                                                {!!vrGetOperationAnalysis?.vrGetOperationAnalysis?.data?.length ? formatMessage({ defaultMessage: "Cập nhật" }) : formatMessage({ defaultMessage: "Tạo" })}
                                            </button>
                                        </div>
                                    </Modal.Footer>
                                </div>
                            </Modal.Body>
                        </Modal>
                    )
                }}
            </Formik>
        </div>

    )
}

export default AddNoteDialog
