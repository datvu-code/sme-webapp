import React, { memo, useEffect, useMemo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { INVOICE_CATEGORY, INVOICE_CATEGORY_BKAV } from '../TemplateSettingProvider';
import { Field, useFormikContext } from 'formik';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import * as Yup from "yup";
import { omit } from 'lodash';
import mutate_prvSaveSettingProviderConnected from '../../../../../graphql/mutate_prvSaveSettingProviderConnected';
import { useMutation, useQuery } from '@apollo/client';
import LoadingDialog from '../../../FrameImage/LoadingDialog';
import {useParams} from 'react-router-dom'
import { useToasts } from 'react-toast-notifications';
import { InputVertical } from '../../../../../_metronic/_partials/controls';
import query_cfGetInvoiceTemplate from '../../../../../graphql/query_cfGetInvoiceTemplate';

const ModalUpdateTemplate = memo(({
    show,
    onHide,
    store,
    onSetSchema,
    system_code
}) => {
    const { formatMessage } = useIntl();
    const {id} = useParams()
    const {addToast} = useToasts()
    const {values, setFieldValue, setValues, resetForm, validateForm, handleSubmit} = useFormikContext()
    const [saveSettingProvider, { loading: loadingSaveSetting }] = useMutation(mutate_prvSaveSettingProviderConnected, {
        awaitRefetchQueries: true,
        refetchQueries: ["prvProviderConnectedDetail"],
    });
    const {data: dataType, loading: loadingDataType} = useQuery(query_cfGetInvoiceTemplate, {
        variables: {
            invoice_with_code: values?.invoice_type == 'with_tax_code' ? 1 : 0,
            provider_connected_id: +id
        },
        skip: !values?.invoice_type || !id,
        fetchPolicy: 'cache-and-network'
    })

    const optionSymbol = useMemo(() => {
        if (!dataType?.cfGetInvoiceTemplate?.data?.length || !values?.type?.value) return []
        let option = dataType?.cfGetInvoiceTemplate?.data?.map(item => {
            return {
                label: item?.series,
                value: item?.id
            }
        })
        if(values?.type?.value == 'vat_invoice') {
            return option?.filter(option => option?.label?.includes('T'))
        }
        return option?.filter(option => option?.label?.includes('M'))

    }, [dataType, values?.type])

    useEffect(() => {
        let formValue = {...values}
        let schema = {
            type: Yup.object()
                .nullable()
                .required(formatMessage({ defaultMessage: "Loại hoá đơn không được bỏ trống" })),
        }
        formValue['type'] = values?.invoice_template?.[`${store?.id}`]?.invoice_category ? (system_code == 'bkav'? INVOICE_CATEGORY_BKAV :INVOICE_CATEGORY)?.find(option => {
            return option?.value == values?.invoice_template?.[`${store?.id}`]?.invoice_category
        }) : null
        if(system_code == 'me_invoice') {
            schema['symbol_select'] = Yup.object()
                .nullable()
                .required(formatMessage({ defaultMessage: "Ký hiệu không được bỏ trống" }));
        } else {
            schema['symbol_input'] = Yup.string()
                .transform((value) => value ?? "")
                .required('Ký hiệu không được bỏ trống')
                .max(10, 'Ký hiệu tối đa 10 ký tự')
                .matches(/^[A-Za-z0-9]+$/, 'Ký hiệu chỉ được gồm chữ cái và số, không dấu và không khoảng trắng');
            formValue['symbol_input'] = values?.invoice_template?.[`${store?.id}`]?.symbol_code
        }
        onSetSchema(schema)
        setValues(formValue)
    }, [system_code])
    useEffect(() => {
        setFieldValue('symbol_select', optionSymbol?.find(option => option?.label == values?.invoice_template?.[`${store?.id}`]?.symbol_code))
    }, [optionSymbol])

    let option = system_code == 'bkav' ? INVOICE_CATEGORY_BKAV : INVOICE_CATEGORY
    return (
        <>
        <Modal
            show={show}
            aria-labelledby="example-modal-sizes-title-md"
            centered
            onHide={onHide}
        >
            <Modal.Header><Modal.Title>{formatMessage({defaultMessage: 'Cài đặt'})}</Modal.Title></Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className='row mb-4'>
                    <div className='col-12'>
                        {!!store?.logoChannel && <img src={toAbsoluteUrl(`/media/logo_${store?.connector_channel_code}.png`)} style={{ width: 15, height: 15, marginRight: 4 }} alt="" />}
                        <strong>{store?.name}</strong>
                    </div>
                </div>
                <div className='row align-items-center'>
                    <div className='col-4'>
                        <span>{formatMessage({defaultMessage: 'Loại hoá đơn'})}</span>
                        <span className='text-warning'>*</span>
                    </div>
                    <div className='col-8'>
                        <Field
                            name="type"
                            component={ReSelectVertical}
                            placeholder="Chọn loại hoá đơn"
                            label={""}
                            onChanged={() => {
                                setFieldValue('symbol_select', null)
                                setFieldValue('symbol_input', "")
                            }}
                            customFeedbackLabel={" "}
                            options={(system_code == 'me_invoice' || system_code == 'bkav') ? option : INVOICE_CATEGORY}
                            isClearable={false}
                        />
                    </div>
                </div>
                <div className='row align-items-center mb-2'>
                    <div className='col-4'>
                        <span>{formatMessage({defaultMessage: 'Ký hiệu hoá đơn'})}</span>
                        <span className='text-warning'>*</span>
                    </div>
                    <div className='col-8'>
                        {system_code == 'me_invoice' ? <Field
                            name="symbol_select"
                            component={ReSelectVertical}
                            placeholder="Chọn ký hiệu"
                            label={""}
                            customFeedbackLabel={" "}
                            options={optionSymbol}
                            isClearable={false}
                        /> :
                            <Field
                                name={'symbol_input'}
                                component={InputVertical}
                                placeholder={'Nhập ký hiệu'}
                                label={""}
                                required
                                customFeedbackLabel={' '}
                            />
                        }
                        
                    </div>
                </div>
                <div className='text-right'>
                    <div className="form-group mb-0">
                        <button
                            id="kt_login_signin_submit"
                            className="btn btn-light btn-elevate mr-3"
                            style={{ width: 100 }}
                            onClick={() => {
                                onHide()
                                resetForm()
                            }}
                        >
                            <span className="font-weight-boldest">
                                {formatMessage({ defaultMessage: 'Hủy' })}
                            </span>
                        </button>
                        <button
                            className={`btn btn-primary font-weight-bold`}
                            style={{ width: 120 }}
                            onClick={async () => {
                                const formErrors = await validateForm();
                                if (Object.keys(formErrors).length > 0) {
                                    handleSubmit();
                                    return
                                }
                                let newValues = {
                                    ...values,
                                    invoice_template: {
                                        ...values?.invoice_template,
                                        [`${store?.id}`]: {
                                            symbol_code: system_code == 'me_invoice' ? values?.symbol_select?.label : values?.symbol_input,
                                            invoice_category: values?.type?.value
                                        }
                                    }
                                }

                                const { data: dataSetting } = await saveSettingProvider({
                                    variables: {
                                        provider_connected_id: +id,
                                        setting: JSON.stringify(omit(newValues, ["__changed__", 'type', 'symbol_select', 'symbol_input'])),
                                    },
                                });
                
                                if (!!dataSetting?.prvSaveSettingProviderConnected?.success) {
                                    addToast(formatMessage({ defaultMessage: "Cập nhật cấu hình thành công" }), { appearance: "success" });
                                } else {
                                    addToast(dataSetting?.prvSaveSettingProviderConnected?.message || formatMessage({ defaultMessage: "Cập nhật cấu hình thất bại" }), { appearance: "error" });
                                }
                                resetForm()
                                onHide()
                            }}
                        >
                            <span className="font-weight-boldest">
                                {formatMessage({ defaultMessage: 'Cập nhật' })}
                            </span>
                        </button>
                    </div>
                </div>
            </Modal.Body>
        </Modal>
        <LoadingDialog show={loadingSaveSetting || loadingDataType} />
        </>
    )
});

export default ModalUpdateTemplate;