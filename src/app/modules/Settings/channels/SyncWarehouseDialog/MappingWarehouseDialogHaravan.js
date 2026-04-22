import React, { useMemo, memo, Fragment, useState } from 'react';
import { Formik, Field } from 'formik';
import { useToasts } from "react-toast-notifications";
import { uniqBy } from 'lodash';
import { useIntl } from 'react-intl';
import Modal from 'react-bootstrap/Modal';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import { useMutation, useQuery } from '@apollo/client';
import Table from 'rc-table';
import 'rc-table/assets/index.css';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import query_scGetWarehouseMapping from '../../../../../graphql/query_scGetWarehouseMapping';
import { ReSelect } from '../../../../../_metronic/_partials/controls/forms/ReSelect';
import mutate_scUpdateWarehouseMapping from '../../../../../graphql/mutate_scUpdateWarehouseMapping';
import SelectWHDialog, { CHON_KHO_DAY_TON, CHON_KHO_XU_LY_DON } from './SelectWHDialog';
import SelectWHProcessDialog, { IS_NOT_PROCESS_ORDER, IS_PROCESS_ORDER } from './SelectWHProcessDialog';
import query_smeWarehouse from '../../../../../graphql/query_smeWarehouse';

const LINK_MULTI = 1;
const LINK_SINGLE = 0;

const MappingWarehouseDialog = ({ onHide, show, storeId }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const [showSelectWh, setShowSelectWH] = useState(null); //sc_warehose_id
    const [whSelected, setWhSelected] = useState({})

    const OPTIONS_LINK_WAREHOUSE = [
        { value: LINK_SINGLE, label: formatMessage({ defaultMessage: "Liên kết 1-1" }) },
        { value: LINK_MULTI, label: formatMessage({ defaultMessage: "Liên kết 1-nhiều" }) }
    ]

    const { data: dataScWarehouseMapping, loading: loadingScWarehouseMapping } = useQuery(query_scGetWarehouseMapping, {
        variables: {
            store_id: storeId
        },
        fetchPolicy: "cache-and-network",
    });

    const { data: dataSmeWarehouse } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'cache-and-network'
    })

    const [scUpdateWarehouseMapping, { loading: loadingScUpdateWarehouseMapping }] = useMutation(mutate_scUpdateWarehouseMapping, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetWarehouseMapping', 'sc_stores_warehouse']
    });

    const optionsSmeWarehouse = useMemo(() => {
        if (!dataSmeWarehouse?.smeWarehouse?.data || dataSmeWarehouse?.smeWarehouse?.data?.length == 0) return [];

        const options = dataSmeWarehouse?.smeWarehouse?.data?.map(wh => ({
            ...wh,
            value: wh?.id,
            label: wh?.name,
        }))

        return options
    }, [dataSmeWarehouse]);

    const initialValues = useMemo(
        () => {
            if (!dataScWarehouseMapping || dataScWarehouseMapping?.scGetWarehouseMapping?.length == 0) return {
                isEdit: false,
                isMutil: false,
                enable_map_multiple_wh: !!show?.enable_map_multiple_wh ? LINK_MULTI : LINK_SINGLE,
            };

            const m = {};
            const link = []
            dataScWarehouseMapping?.scGetWarehouseMapping?.forEach(mp => {
                const { sc_warehouse_id, sme_warehouse_id, is_process_order } = mp;
                if (!link.includes(sc_warehouse_id)) link.push(sc_warehouse_id)
                if (!m[sc_warehouse_id]) m[sc_warehouse_id] = [];
                if (!!sme_warehouse_id) m[sc_warehouse_id].push({ sme_warehouse_id, is_process_order })
            })

            setWhSelected(m)
            const scWarehouseValues = {}

            Object.keys(m).forEach(sc_warehouse_id => {
                const wd = m[sc_warehouse_id];
                const _whMapping = optionsSmeWarehouse
                    ?.map(wh => {
                        const op = wd?.find(_ => _?.sme_warehouse_id == wh?.value);
                        if (!!op) return {
                            ...wh,
                            is_process_order: op?.is_process_order
                        }
                        return null
                    })?.filter(_ => _)
                scWarehouseValues[`sme_warehouse_mapping_${sc_warehouse_id}`] = _whMapping?.length == 0 ? null : _whMapping
            })

            return {
                ...scWarehouseValues,
                isEdit: false,
                isMutil: link.length > 1,
                enable_map_multiple_wh: !!show?.enable_map_multiple_wh ? LINK_MULTI : LINK_SINGLE
            }
        }, [optionsSmeWarehouse, dataScWarehouseMapping]
    );

    const getRow = (data) => {
        let d = [];
        data?.forEach(_ => {
            if (!d.some(__ => __?.sc_warehouse_id == _?.sc_warehouse_id)) d.push(_)
        })
        return d
    }

    const onHideSelectWh = () => {
        setShowSelectWH(null);
    }

    const onOpenSelectWH = ({ record, type, values }) => {
        setShowSelectWH({ sc_warehouse_id: record?.sc_warehouse_id, type })
        setWhSelected(prev => ({ ...prev, [record?.sc_warehouse_id]: values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`]?.map(_ => ({ sme_warehouse_id: _?.value, is_process_order: _?.is_process_order })) }))
    }

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={null}
            enableReinitialize
        >
            {({
                handleSubmit,
                values,
                validateForm,
                setFieldValue,
                errors,
                touched,
                setFieldTouched,
                ...rest
            }) => {
                const isEdit = Object.keys(values)?.filter(_ => _?.includes('isEdit')).some(_ => !!values[_]);

                return (
                    <Fragment>
                        <LoadingDialog show={loadingScUpdateWarehouseMapping} />
                        <Modal
                            show={!!show}
                            aria-labelledby="example-modal-sizes-title-xl"
                            centered
                            size="lg"
                            backdrop={true}
                            onHide={() => { }}
                        >
                            <Modal.Header closeButton={true}>
                                <Modal.Title>
                                    {formatMessage({ defaultMessage: 'Thông tin liên kết kho' })}
                                </Modal.Title>
                            </Modal.Header>
                            <Modal.Body className="overlay overlay-block cursor-default">
                                {loadingScWarehouseMapping && (
                                    <div className='d-flex align-items-center justify-content-center' style={{ minHeight: 150 }}>
                                        <span className="spinner spinner-primary" />
                                    </div>
                                )}
                                {!loadingScWarehouseMapping && (
                                    <Fragment>
                                        <div className="d-flex pb-4">
                                            {OPTIONS_LINK_WAREHOUSE?.map(item => (
                                                <label key={`item--${item?.value}`} className="radio mr-4">
                                                    <input
                                                        type="radio"
                                                        checked={values?.enable_map_multiple_wh == item.value}
                                                        onChange={async (e) => {
                                                            // chuyển từ 1-1 sang 1-n hay ngược lại thì đều reset lại values
                                                            const sme_warehouse_mappings = Object.keys(values).filter(_ => _.includes('sme_warehouse_mapping'));
                                                            sme_warehouse_mappings.forEach(k => {
                                                                setFieldValue(k, null)
                                                            })
                                                            setFieldValue('enable_map_multiple_wh', item.value)
                                                        }}
                                                    />
                                                    <span></span>
                                                    &ensp;{item?.label}
                                                </label>
                                            ))}
                                        </div>

                                        {values?.isMutil && (
                                            <div className='d-flex justify-content-between align-items-center mb-2'>
                                                <div className='d-flex align-items-center'>
                                                    <img
                                                        className="mr-2"
                                                        src={toAbsoluteUrl(`/media/logo_${dataScWarehouseMapping?.scGetWarehouseMapping?.[0]?.scWarehouse?.storeChannel?.connector_channel_code}.png`)}
                                                        style={{ width: 14, height: 14, objectFit: "contain" }}
                                                    />
                                                    <span>
                                                        {dataScWarehouseMapping?.scGetWarehouseMapping?.[0]?.scWarehouse?.storeChannel?.name}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                        <Table
                                            className="upbase-table"
                                            columns={[
                                                {
                                                    title: formatMessage({ defaultMessage: 'STT' }),
                                                    dataIndex: 'idex',
                                                    key: 'idex',
                                                    align: 'center',
                                                    width: '10%',
                                                    render: (item, record, index) => {
                                                        return (
                                                            <div className='d-flex flex-column'>
                                                                <span>{index + 1}</span>
                                                            </div>
                                                        )
                                                    }
                                                },
                                                {
                                                    title: values?.isMutil ? formatMessage({ defaultMessage: 'Kho kênh bán' }) : formatMessage({ defaultMessage: 'Gian hàng' }),
                                                    dataIndex: 'id',
                                                    key: 'id',
                                                    align: 'left',
                                                    width: '50%',
                                                    render: (item, record) => {
                                                        return (
                                                            <div className='d-flex flex-column'>
                                                                {values?.isMutil ? (
                                                                    <div className='d-flex align-items-center mb-2'>
                                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="mr-2 bi bi-house-door" viewBox="0 0 16 16">
                                                                            <path d="M8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4.5a.5.5 0 0 0 .5-.5v-4h2v4a.5.5 0 0 0 .5.5H14a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.354 1.146ZM2.5 14V7.707l5.5-5.5 5.5 5.5V14H10v-4a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5v4H2.5Z" />
                                                                        </svg>
                                                                        <span>{record?.scWarehouse?.warehouse_name}</span>
                                                                    </div>
                                                                ) : (
                                                                    <div className='d-flex align-items-center mb-2'>
                                                                        <img
                                                                            className="mr-2"
                                                                            src={toAbsoluteUrl(`/media/logo_${record?.scWarehouse?.storeChannel?.connector_channel_code}.png`)}
                                                                            style={{ width: 14, height: 14, objectFit: "contain" }}
                                                                        />
                                                                        <span>
                                                                            {record?.scWarehouse?.storeChannel?.name}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                                <span className='text-secondary-custom'>{values?.isMutil ? formatMessage({ defaultMessage: 'Địa chỉ kho hàng' }) : formatMessage({ defaultMessage: 'Địa chỉ giao hàng' })}:</span>
                                                                <span>{record?.scWarehouse?.address}</span>
                                                            </div>
                                                        )
                                                    }
                                                },
                                                {
                                                    title: formatMessage({ defaultMessage: ' Kho vật lý' }),
                                                    dataIndex: 'sme_warehouse_id',
                                                    key: 'sme_warehouse_id',
                                                    align: 'left',
                                                    width: '40%',
                                                    render: (item, record) => {
                                                        const disabledSelectWh = !values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`]?.length
                                                        return (
                                                            <Fragment>
                                                                {!values[`isEdit-${record?.sc_warehouse_id}`] && !values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`] &&
                                                                    <div className='d-flex justify-content-between align-items-center'>
                                                                        <span className='text-danger'>
                                                                            {formatMessage({ defaultMessage: 'Trong thời gian không liên kết, đơn hàng phát sinh không thể khóa/khấu trừ tồn kho và đồng bộ hàng tồn kho không thể thực hiện được.' })}
                                                                        </span>
                                                                        <i
                                                                            className="far fa-edit cursor-pointer ml-4"
                                                                            style={{ color: '#000000' }}
                                                                            onClick={() => setFieldValue(`isEdit-${record?.sc_warehouse_id}`, true)}
                                                                        />
                                                                    </div>}

                                                                {values?.enable_map_multiple_wh == LINK_MULTI ?
                                                                    ((!values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`] && !!values[`isEdit-${record?.sc_warehouse_id}`]
                                                                        || !!values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`])
                                                                        && <>
                                                                            <div className='d-flex align-items-center'>

                                                                                <span style={{ width: 90 }}>
                                                                                    {formatMessage({ defaultMessage: "Kho đẩy tồn" })}
                                                                                </span>
                                                                                <InfoIcon text={formatMessage({ defaultMessage: "Tổng số tồn kho sẽ được tính từ tất cả các kho vật lý được chọn." })} />
                                                                                <button className="btn btn-primary px-5 py-2"
                                                                                    onClick={() => {
                                                                                        onOpenSelectWH({ record, type: CHON_KHO_DAY_TON, values })
                                                                                    }}
                                                                                >
                                                                                    {formatMessage({ defaultMessage: "Chọn kho" })}
                                                                                </button>
                                                                            </div>
                                                                            <div
                                                                                className='text-info'
                                                                                style={{ cursor: "pointer", textDecoration: "underline" }}
                                                                                onClick={() => {
                                                                                    onOpenSelectWH({ record, type: CHON_KHO_DAY_TON, values })
                                                                                }}>
                                                                                {formatMessage({ defaultMessage: "Đã chọn" })} {values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`]?.length ?? 0} {formatMessage({ defaultMessage: "kho hàng" })}
                                                                            </div>

                                                                            <div className='d-flex align-items-center  mt-3'>

                                                                                <span style={{ width: 90 }}>
                                                                                    {formatMessage({ defaultMessage: "Kho xử lý đơn" })}
                                                                                </span>
                                                                                <InfoIcon text={formatMessage({ defaultMessage: "Đơn hàng sẽ được xử lý ở một trong các kho được chọn." })} />
                                                                                <button className="btn btn-primary px-5 py-2"
                                                                                    disabled={disabledSelectWh}
                                                                                    onClick={() => {
                                                                                        onOpenSelectWH({ record, type: CHON_KHO_XU_LY_DON, values })
                                                                                    }}
                                                                                >
                                                                                    {formatMessage({ defaultMessage: "Chọn kho" })}
                                                                                </button>
                                                                            </div>
                                                                            <div
                                                                                className='text-info'
                                                                                style={{ cursor: "pointer", textDecoration: "underline" }}
                                                                                onClick={() => {
                                                                                    if (!disabledSelectWh) {
                                                                                        onOpenSelectWH({ record, type: CHON_KHO_XU_LY_DON, values })
                                                                                    }
                                                                                }}>
                                                                                {formatMessage({ defaultMessage: "Đã chọn" })} {values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`]?.filter(_ => _?.is_process_order == IS_PROCESS_ORDER)?.length ?? 0} {formatMessage({ defaultMessage: "kho hàng" })}
                                                                            </div>
                                                                        </>
                                                                    ) :
                                                                    <>
                                                                        {!values[`isEdit-${record?.sc_warehouse_id}`] && !!values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`] && (
                                                                            <div className='d-flex justify-content-between align-items-center'>
                                                                                <div className='d-flex flex-column'>
                                                                                    <div className='d-flex align-items-center mb-2'>
                                                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="mr-2 bi bi-house-door" viewBox="0 0 16 16">
                                                                                            <path d="M8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4.5a.5.5 0 0 0 .5-.5v-4h2v4a.5.5 0 0 0 .5.5H14a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.354 1.146ZM2.5 14V7.707l5.5-5.5 5.5 5.5V14H10v-4a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5v4H2.5Z" />
                                                                                        </svg>
                                                                                        <span>{values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`][0]?.label}</span>
                                                                                    </div>
                                                                                    <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Địa chỉ kho hàng' })}:</span>
                                                                                    <span>{values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`][0]?.address}</span>
                                                                                </div>
                                                                                <i
                                                                                    className="far fa-edit cursor-pointer ml-4"
                                                                                    style={{ color: '#000000' }}
                                                                                    onClick={() => setFieldValue(`isEdit-${record?.sc_warehouse_id}`, true)}
                                                                                />
                                                                            </div>
                                                                        )}
                                                                        {!!values[`isEdit-${record?.sc_warehouse_id}`] && (
                                                                            <div className='d-flex flex-column'>
                                                                                <div className='mb-2'>
                                                                                    <Field
                                                                                        name={`sme_warehouse_mapping_${record?.sc_warehouse_id}`}
                                                                                        component={ReSelect}
                                                                                        hideBottom
                                                                                        placeholder={formatMessage({ defaultMessage: 'Chọn kho vật lý' })}
                                                                                        label={""}
                                                                                        customFeedbackLabel={' '}
                                                                                        options={optionsSmeWarehouse}
                                                                                        isClearable={false}
                                                                                    />
                                                                                </div>
                                                                                {!!values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`] && (
                                                                                    <div className='d-flex flex-column'>
                                                                                        <span className='text-secondary-custom'>{formatMessage({ defaultMessage: 'Địa chỉ kho hàng' })}:</span>
                                                                                        <span>{Array.isArray(values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`])
                                                                                            ? values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`]?.map((_, idx) => {
                                                                                                return <div key={idx}>{_?.address}</div>
                                                                                            })
                                                                                            : values[`sme_warehouse_mapping_${record?.sc_warehouse_id}`]?.address}</span>
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        )}
                                                                    </>
                                                                }

                                                            </Fragment>
                                                        )
                                                    }
                                                }
                                            ]}
                                            data={getRow(dataScWarehouseMapping?.scGetWarehouseMapping)}
                                            emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                                <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                                <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}</span>
                                            </div>}
                                            tableLayout="auto"
                                            sticky={{ offsetHeader: 0 }}
                                        />
                                        {isEdit && <div className='d-flex align-items-center mt-2'>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-exclamation-triangle-fill mr-2 text-danger" viewBox="0 0 16 16">
                                                <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
                                            </svg>
                                            <span className='text-danger'>
                                                {formatMessage({ defaultMessage: 'Lưu ý: Tồn kho và đơn hàng sẽ được xử lý và đồng bộ từ kho liên kết mới' })}
                                            </span>
                                        </div>}
                                    </Fragment>
                                )}
                            </Modal.Body>
                            <Modal.Footer
                                className="form p-4 d-flex justify-content-end"
                                style={{ borderTop: '1px solid #dbdbdb' }}
                            >
                                <div className="form-group">
                                    <button
                                        type="button"
                                        onClick={onHide}
                                        className="btn btn-secondary"
                                        style={{ width: 120 }}
                                    >
                                        {isEdit
                                            ? formatMessage({ defaultMessage: 'Huỷ' })
                                            : formatMessage({ defaultMessage: 'Đóng' })}
                                    </button>
                                    {isEdit && (
                                        <button
                                            type="submit"
                                            className="btn btn-primary ml-2"
                                            style={{ width: 120 }}
                                            onClick={async () => {
                                                try {
                                                    const keys = Object.keys(values)
                                                    getRow(dataScWarehouseMapping?.scGetWarehouseMapping)?.forEach(r => {
                                                        const sc_warehouse_id = r?.sc_warehouse_id;
                                                        if (!keys?.some(k => k?.includes("sme_warehouse_mapping_" + sc_warehouse_id))) keys.push("sme_warehouse_mapping_" + sc_warehouse_id) // trường hợp bấm x trong ô select thì sẽ bị cleả hẳn data luôn nên phải bổ sung chỗ này
                                                    })
                                                    const bodyRequest = {
                                                        enable_map_multiple_wh: values?.enable_map_multiple_wh,
                                                        store_id: dataScWarehouseMapping?.scGetWarehouseMapping?.[0]?.scWarehouse?.storeChannel?.id,
                                                        mappings: keys.map(k => { // mặc định phải đọc từ values ra, và mặc định phải map vào values khi get dữ liệu về, reset values khi chuyển trạng thái liên kết 1-1 <-> 1-n
                                                            if (k.includes('sme_warehouse_mapping')) {
                                                                let data = [];
                                                                const sc_warehouse_id = +k.replace('sme_warehouse_mapping_', "");
                                                                const _val = Array.isArray(values[k]) ? values[k] : !!values[k] ? [values[k]] : []
                                                                const d = dataScWarehouseMapping?.scGetWarehouseMapping?.find(_ => _?.sc_warehouse_id == sc_warehouse_id)
                                                                if (_val.length == 0) { // trường hợp kho kênh bán không còn liên kết noà với kho vật lý
                                                                    data.push({
                                                                        maping_id: d?.id,
                                                                        sme_warehouse_id: null,
                                                                        fulfillment_provider_type: null,
                                                                        fulfillment_provider_connected_id: null,
                                                                        provider_warehouse_code: null,
                                                                        sc_warehouse_id: sc_warehouse_id,
                                                                        is_process_order: values?.enable_map_multiple_wh == LINK_MULTI ? IS_NOT_PROCESS_ORDER : IS_PROCESS_ORDER
                                                                    })
                                                                }
                                                                else {
                                                                    _val.forEach(v => {
                                                                        data.push({
                                                                            maping_id: d?.id, // lấy ra id đầu tiên : trường hợp 1-n thì BE báo không cần dùng đến trường này nhưng 1-1 thì có, và BE sẽ nhận dữ liệu truyền lên từ FE để update vào db (không truyền lên = xoá) => lấy phần tử đầu tiên dùng id của nó, các phần tử khác không truyển lên = xoá bỏ
                                                                            sme_warehouse_id: v?.value || null,
                                                                            fulfillment_provider_type: v?.fulfillment_by,
                                                                            fulfillment_provider_connected_id: v?.fulfillment_provider_connected_id,
                                                                            provider_warehouse_code: v?.fulfillment_provider_wms_code || null,
                                                                            sc_warehouse_id: sc_warehouse_id,
                                                                            is_process_order: values?.enable_map_multiple_wh == LINK_MULTI ? (v?.is_process_order ?? IS_NOT_PROCESS_ORDER) : IS_PROCESS_ORDER
                                                                        })
                                                                    })
                                                                }
                                                                return data
                                                            }
                                                            return null
                                                        }).filter(_ => _).flat()
                                                    };

                                                    const bodyExistSWI = bodyRequest?.mappings?.filter(item => !!item?.sme_warehouse_id);
                                                    const uniqBodyRequest = uniqBy(bodyExistSWI, 'sme_warehouse_id');

                                                    if (uniqBodyRequest?.length != bodyExistSWI?.length) {
                                                        addToast(formatMessage({ defaultMessage: 'Không được thiết lập nhiều kho kênh bán liên kết cùng một kho vật lý' }), { appearance: "error" });
                                                        return;
                                                    }

                                                    // console.log("~~~~~", bodyRequest);
                                                    // return;
                                                    const { data } = await scUpdateWarehouseMapping({
                                                        variables: bodyRequest
                                                    });

                                                    if (!!data?.scUpdateWarehouseMapping?.success) {
                                                        addToast(formatMessage({ defaultMessage: 'Cập nhật thông tin liên kết kho thành công' }), { appearance: "success" });
                                                    } else {
                                                        addToast(formatMessage({ defaultMessage: 'Cập nhật thông tin liên kết kho thất bại' }), { appearance: "error" });
                                                    }
                                                    onHide();
                                                } catch (e) {
                                                    console.log("err", e);
                                                    addToast(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: "error" });
                                                }
                                            }}
                                        >
                                            {formatMessage({ defaultMessage: 'Cập nhật' })}
                                        </button>
                                    )}
                                </div>
                            </Modal.Footer>
                        </Modal>

                        {!!showSelectWh && showSelectWh?.type == CHON_KHO_DAY_TON && <SelectWHDialog
                            showSelectWh={showSelectWh}
                            onHideSelectWh={onHideSelectWh}
                            sme_warehouses={dataSmeWarehouse?.smeWarehouse?.data}
                            setFieldValue={setFieldValue}
                            whSelected={whSelected}
                            setWhSelected={setWhSelected}
                            optionsSmeWarehouse={optionsSmeWarehouse}
                            values={values}
                        />}

                        {!!showSelectWh && showSelectWh?.type == CHON_KHO_XU_LY_DON && <SelectWHProcessDialog
                            showSelectWh={showSelectWh}
                            onHideSelectWh={onHideSelectWh}
                            sme_warehouses={dataSmeWarehouse?.smeWarehouse?.data}
                            setFieldValue={setFieldValue}
                            whSelected={whSelected}
                            setWhSelected={setWhSelected}
                            optionsSmeWarehouse={optionsSmeWarehouse}
                            values={values}
                        />}
                    </Fragment>
                )
            }}
        </Formik>
    )
}

const InfoIcon = ({ text }) => {
    return <OverlayTrigger
        overlay={
            <Tooltip>
                <span>{text}</span>
            </Tooltip>
        }
    >
        <span className='ml-2 mr-4' style={{ cursor: 'pointer' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-info-circle" viewBox="0 0 16 16">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
            </svg>
        </span>
    </OverlayTrigger>
}
export default memo(MappingWarehouseDialog);