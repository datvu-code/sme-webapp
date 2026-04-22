import React, { memo, useMemo, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useToasts } from 'react-toast-notifications';
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import axios from "axios";
import { useMutation, useQuery } from '@apollo/client';
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import { Field, Formik } from 'formik';
import { ReSelectVertical } from '../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import _ from 'lodash';
import * as Yup from "yup";
import { PROTOCOL_IN } from '../WarehouseBillsUIHelper';
import { TextArea } from '../../../../_metronic/_partials/controls';
import { saveAs } from 'file-saver';
import { useSelector } from 'react-redux';
import { useIntl } from 'react-intl';
import ModalResult from '../WarehouseBillCreate/components/ModalResult';
import query_sme_product_status from '../../../../graphql/query_sme_product_status';
import { InputSelectAddons } from '../../../../_metronic/_partials/controls/forms/InputSelectAddons';
import DatePicker from 'rsuite/DatePicker';
import mutate_createPurchaseOrder from '../../../../graphql/mutate_createPurchaseOrder';
import dayjs from 'dayjs';
import {useHistory} from 'react-router-dom'
import query_smeWarehouse from '../../../../graphql/query_smeWarehouse';

const ModalUploadFilePO = ({
    dataSupplier,
    dataBrand,
    onHide,
}) => {
    const { formatMessage } = useIntl();
    const user = useSelector((state) => state.auth.user);
    const { addToast } = useToasts();
    const inputRef = useRef(null);
    const [linkFile, setLinkFile] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [loading, setLoading] = useState(false);
    const [modalResult, setModalResult] = useState(false)
    const [show, setShow] = useState(true)
    const [dataResults, setDataResults] = useState([])
    const history = useHistory()

    const { data: dataProductStatus } = useQuery(query_sme_product_status, {
        fetchPolicy: 'cache-and-network',
    });

    const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'cache-and-network',
        variables: {
            where: {
                fulfillment_by: {
                    _nin: [3]
                },
                status: { _eq: 10 }
            }
        },
    });

    const [createPurchaseOrder, {loading: loadingCreatePurchaseOrder}] = useMutation(mutate_createPurchaseOrder,{
        awaitRefetchQueries: true,
        refetchQueries: ['sme_purchase_orders', 'sme_purchase_orders_aggregate', 'sme_purchase_order_items']
    })

    const PRODUCT_STATUS_TYPE = useMemo(() => {
            if (!dataProductStatus?.sme_product_status) {
                return [{
                    label: 'Mới',
                    value: 'NEW',
                }]
            }
            return [{
                label: 'Mới',
                value: 'NEW',
            }].concat(dataProductStatus?.sme_product_status?.filter((status) => status?.status)?.map(item =>({ label: item?.name, value: item?.status_code})))
        }, [dataProductStatus])

    const resetData = () => {
        setLinkFile(null)
        setFileName(null)
        onHide();
    }

    const handleFileChange = async (event) => {
        const fileObj = event.target.files && event.target.files[0];
        const fileInput = event.target;
        if (!fileObj) {
            return;
        }

        if (event.target.files[0].size > 5048576) {
            addToast(formatMessage({ defaultMessage: 'Dung lượng file tối đa 2MB' }), { appearance: 'error' });
            fileInput.value = '';
            return;
        }
        const fileType = event.target.files[0].type;
        if (fileType !== 'application/vnd.ms-excel' && fileType !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
            addToast(formatMessage({ defaultMessage: 'Chưa đúng định dạng file' }), { appearance: 'error' });
            fileInput.value = '';
            return;
        }

        setLoading(true)
        try {
            let formData = new FormData();
            formData.append('type', 'file')
            formData.append('file', fileObj, fileObj.name)
            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
            });
            if (res.data?.success) {
                setLinkFile(res.data?.data.source)
                setFileName(fileObj.name)
            } else {
                addToast(formatMessage({ defaultMessage: 'Upload file không thành công.' }), { appearance: 'error' });
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            setLoading(false)
            fileInput.value = '';
        }
    }
    return (
        <>
            {modalResult && <ModalResult onHide={() => {
                setModalResult(false)
                if (dataResults?.id) {
                    history.push(`/products/po-bill/${dataResults?.id}`)
                }
                setDataResults(null)
                onHide()
            }} dataResults={dataResults} />}
            <LoadingDialog show={loadingCreatePurchaseOrder} />
            {show &&
                <Formik
                    initialValues={{
                        warehouseId: dataWarehouse?.smeWarehouse?.data?.map(item => ({value: item?.id, label: item?.name, is_default: item?.is_default}))?.find(wh => wh?.is_default) 
                            || dataWarehouse?.smeWarehouse?.data?.map(item => ({value: item?.id, label: item?.name}))[0],
                        brandId: _.map(
                            _.filter(
                                dataBrand?.sme_brands, _brand => !!_brand?.is_default
                            ),
                            _brand => ({ value: _brand?.id, label: _brand?.name })
                        )[0],
                        supplier: _.map(
                            _.filter(
                                dataSupplier?.sme_suppliers, _supplier => !!_supplier?.is_default
                            ),
                            _supplier => ({ value: _supplier?.id, label: _supplier?.name })
                        )[0],
                        note: '',
                        statusType: PRODUCT_STATUS_TYPE?.find(option => option.value == 'NEW'),
                        protocol: _.find(PROTOCOL_IN, _bill => _bill.value == 2),
                        // discount: 0
                    }}
                    validationSchema={Yup.object().shape({
                        note: Yup.string()
                            .notRequired()
                            .max(255, formatMessage({ defaultMessage: 'Ghi chú tối đa 255 ký tự' })),
                        // discount : Yup.number()
                        //     .max(120000000, formatMessage({ defaultMessage: "{name} tối đa {max}đ" }, { max: '120,000,000', name: formatMessage({ defaultMessage: "Giảm giá thêm" }) })),

                    })}
                    enableReinitialize
                >
                    {({
                        values,
                        handleSubmit,
                        setFieldValue,
                        validateForm
                    }) => {
                        return (
                            <Modal
                                size="lg"
                                show={show}
                                aria-labelledby="example-modal-sizes-title-sm"
                                dialogClassName="modal-show-connect-product"
                                centered
                                onHide={resetData}
                                backdrop={true}
                            >
                                <>
                                    <Modal.Header closeButton={true}>
                                        <Modal.Title>
                                            {formatMessage({ defaultMessage: 'Thêm PO theo file' })}
                                        </Modal.Title>
                                    </Modal.Header>
                                    <Modal.Body className="overlay overlay-block cursor-default px-10 pb-15" style={{ position: 'relative' }}>
                                        <i
                                            className="fas fa-times"
                                            onClick={resetData}
                                            style={{ position: 'absolute', top: -45, right: 20, fontSize: 24, cursor: 'pointer' }}
                                        />
                                        <div className='row'>
                                            <div className='col-3'>{formatMessage({ defaultMessage: 'Kho' })} <span className='text-danger'>*</span></div>
                                            <div className='col-9 px-0'>
                                                <Field
                                                    name="warehouseId"
                                                    component={ReSelectVertical}
                                                    onChanged={() => {
                                                        setFieldValue('__changed__', true)
                                                        setFileName(null)
                                                        setLinkFile(null)
                                                    }}
                                                    placeholder=""
                                                    label={""}
                                                    customFeedbackLabel={' '}
                                                    options={dataWarehouse?.smeWarehouse?.data?.map(__ => {
                                                        return {
                                                            label: __.name,
                                                            value: __.id
                                                        }
                                                    })}
                                                    isClearable={false}
                                                />
                                            </div>
                                            <div className='col-3'>{formatMessage({ defaultMessage: 'Hình thức {title} kho' }, { title: formatMessage({ defaultMessage: 'nhập' }) })} <span className='text-danger'>*</span></div>
                                            <div className='col-9 px-0'>
                                                <Field
                                                    name="protocol"
                                                    required
                                                    component={ReSelectVertical}
                                                    onChange={() => {
                                                        setFieldValue('__changed__', true)
                                                    }}
                                                    placeholder=""
                                                    label={""}
                                                    customFeedbackLabel={' '}
                                                    options={PROTOCOL_IN.filter(__ => __.value != 0 && __.value != 1)}
                                                    isClearable={false}
                                                />
                                            </div>
                                            
                                            <div className='col-3'>{formatMessage({ defaultMessage: 'Trạng thái hàng hóa' })} <span className='text-danger'>*</span></div>
                                            <div className='col-9 px-0'>
                                                <Field
                                                    name="statusType"
                                                    component={ReSelectVertical}
                                                    onChanged={() => {
                                                        setFieldValue('__changed__', true)
                                                        setFileName(null)
                                                        setLinkFile(null)
                                                    }}
                                                    required
                                                    placeholder=""
                                                    customFeedbackLabel={' '}
                                                    options={PRODUCT_STATUS_TYPE}
                                                    isClearable={false}
                                                />
                                            </div>
                                            <div className='col-3'>{formatMessage({ defaultMessage: 'Nhãn hàng' })} <span className='text-danger'>*</span></div>
                                            <div className='col-9 px-0'>
                                                <Field
                                                    name="brandId"
                                                    component={ReSelectVertical}
                                                    onChanged={() => {
                                                        setFieldValue('__changed__', true)
                                                        setFileName(null)
                                                        setLinkFile(null)
                                                    }}
                                                    placeholder=""
                                                    label={""}
                                                    customFeedbackLabel={' '}
                                                    options={dataBrand?.sme_brands?.map(__ => {
                                                        return {
                                                            label: __.name,
                                                            value: __.id
                                                        }
                                                    })}
                                                    isClearable={false}
                                                />
                                            </div>
                                            <div className='col-3'>{formatMessage({ defaultMessage: 'Nhà cung cấp' })} <span className='text-danger'>*</span></div>
                                            <div className='col-9 px-0'>
                                                <Field
                                                    name="supplier"
                                                    component={ReSelectVertical}
                                                    onChanged={() => {
                                                        setFieldValue('__changed__', true)
                                                        setFileName(null)
                                                        setLinkFile(null)
                                                    }}
                                                    placeholder=""
                                                    label={""}
                                                    customFeedbackLabel={' '}
                                                    options={dataSupplier?.sme_suppliers?.map(__ => {
                                                        return {
                                                            label: __.name,
                                                            value: __.id
                                                        }
                                                    })}
                                                    isClearable={false}
                                                />
                                            </div>
                                            <div className='col-3'>
                                                <p className="mb-4">Thời gian nhận hàng dự kiến<span className="text-danger ml-2">*</span></p>
                                            </div>
                                            <div className='col-9 px-0'>
                                                <DatePicker onChange={date => {
                                                        setFieldValue(`expectReceiveTime`, date? dayjs(date).startOf('hour').unix() : null)
                                                    }}
                                                    format={"dd/MM/yyyy HH:00"}
                                                    placeholder="Chọn thời gian nhận hàng dự kiến"
                                                    value={values[`expectReceiveTime`] ? new Date(values[`expectReceiveTime`]*1000): null}
                                                    className="w-100"
                                                />
                                            </div>
                                            {/* <div className="col-3">{formatMessage({ defaultMessage: 'Giảm giá thêm' })}</div>
                                            <div className="col-9 px-0 mb-6">
                                                <Field
                                                    name={`discount`}
                                                    component={InputSelectAddons}
                                                    addOnRight="đ"
                                                    unitOptions={[]}
                                                    label={''}
                                                    required={false}
                                                    customFeedbackLabel={' '}
                                                />
                                            </div> */}
                                            <div className='col-3'>{formatMessage({ defaultMessage: 'Ghi chú' })}</div>
                                            <div className='col-9 px-0'>
                                                <Field
                                                    name="note"
                                                    component={TextArea}
                                                    placeholder={formatMessage({ defaultMessage: "Nhập ghi chú" })}
                                                    label={''}
                                                    required={false}
                                                    customFeedbackLabel={' '}
                                                    cols={['', 'col-12']}
                                                    countChar
                                                    rows={4}
                                                    maxChar={'255'}
                                                />
                                            </div>
                                            <div className='col-3'>{formatMessage({ defaultMessage: 'Tải excel mẫu' })}</div>
                                            <div className='col-9 px-0 mb-6'>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (process.env.REACT_APP_MODE !== 'PROD') {
                                                            saveAs('https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/Stagging/Filemaudathang.xlsx', 'Filemaudathang')
                                                        } else {
                                                            saveAs('https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/prod/Filemaudathang.xlsx', 'Filemaudathang')
                                                        }
                                                    }}
                                                    className="btn btn-primary btn-elevate mr-3"
                                                >
                                                    {formatMessage({ defaultMessage: 'Tải file mẫu tại đây' })}
                                                </button>
                                            </div>
                                            <div className='col-3'> {formatMessage({ defaultMessage: 'Tải tập tin lên' })} <span className='text-danger'>*</span></div>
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
                                                            onClick={async e => {
                                                                inputRef.current.click();
                                                            }}
                                                        >
                                                            <SVG
                                                                src={toAbsoluteUrl("/media/svg/icon.svg")}
                                                                className="h-75 align-self-end mb-5"
                                                            ></SVG>
                                                        </div>
                                                        <b className='fs-16 mb-2'>Click or drag file to this area to upload</b>
                                                        <div className='text-secondary-custom fs-14'>{formatMessage({ defaultMessage: 'File dưới {min}MB, định dạng xls' }, { min: 2 })}</div>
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
                                                <div className='text-secondary-custom fs-14'>{formatMessage({ defaultMessage: 'File nhập có dung lượng tối đa {max}MB và {maxRecord} bản ghi' }, { max: 2, maxRecord: '200' })}</div>
                                            </div>
                                        </div>
                                    </Modal.Body>
                                    <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                                        <div className="form-group">
                                            <button
                                                type="submit"
                                                disabled={fileName ? false : true}
                                                onClick={async () => {
                                                    const errors = await validateForm(values);
                                                    if (Object.values(errors).length > 0) {
                                                        handleSubmit();
                                                        addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
                                                        return;
                                                    }
                                                    if(!values?.expectReceiveTime) {
                                                        addToast('Vui lòng chọn thời gian nhận dự kiến', {appearance: 'error'})
                                                        return;
                                                    }
                                    
                                                    const nowTimestamp = dayjs(new Date()).unix()
                                                    if(!!values?.expectReceiveTime && values?.expectReceiveTime <= nowTimestamp) {
                                                        addToast('Thời gian nhận dự kiến không hợp lệ', {appearance: 'error'})
                                                        return;
                                                    }
                                                    const {data} = await createPurchaseOrder({
                                                        variables: {
                                                            data: {
                                                                warehouseId: values?.warehouseId?.value,
                                                                brandId: values?.brandId?.value,
                                                                supplierId: values?.supplier?.value,
                                                                productStatusCode: values?.statusType?.value,
                                                                estimateArrivalAt : new Date(values?.expectReceiveTime*1000),
                                                                protocol: values?.protocol?.value,
                                                                // discountPrice: values?.discount,
                                                                note: values?.note,
                                                                fileUrl: linkFile
                                                            }
                                                        }
                                                    })
                                                    if (data?.createPurchaseOrder?.success) {
                                                        setDataResults({
                                                            total: data?.createPurchaseOrder?.totalRow,
                                                            totalSuccess: data?.createPurchaseOrder?.totalRow - data?.createPurchaseOrder?.errors?.length,
                                                            errors: data?.createPurchaseOrder?.errors,
                                                            id: data?.createPurchaseOrder?.id
                                                        })
                                                        setModalResult(true)
                                                        setShow(false)
                                                    } else {
                                                        if(data?.createPurchaseOrder?.errors?.length) {
                                                            setDataResults({
                                                                total: data?.createPurchaseOrder?.totalRow,
                                                                totalSuccess: data?.createPurchaseOrder?.totalRow - data?.createPurchaseOrder?.errors?.length,
                                                                errors: data?.createPurchaseOrder?.errors,
                                                            })
                                                            setModalResult(true)
                                                            setShow(false)
                                                        } else {
                                                            addToast(data?.createPurchaseOrder?.message || formatMessage({defaultMessage: 'Tạo phiếu đặt hàng không thành công'}), {appearance: 'error'})
                                                        }
                                                    }
                                                }}
                                                className="btn btn-primary btn-elevate mr-3"
                                                style={{ width: 100 }}
                                            >
                                                {formatMessage({ defaultMessage: 'Đồng ý' })}
                                            </button>
                                        </div>
                                    </Modal.Footer>
                                </>
                            </Modal >
                        )
                    }}
                </Formik>
            }
        </>
    )
};

export default memo(ModalUploadFilePO);