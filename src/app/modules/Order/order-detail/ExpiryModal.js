import { useMutation, useQuery } from '@apollo/client';
import dayjs from 'dayjs';
import { Field, Formik } from 'formik';
import Table from 'rc-table';
import React, { useMemo, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import { useIntl } from 'react-intl';
import * as Yup from "yup";
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { Checkbox, InputVertical } from '../../../../_metronic/_partials/controls';
import mutate_coChangeOrderItemInventoryLocation from '../../../../graphql/mutate_coChangeOrderItemInventoryLocation';
import query_stockByVariantAndExpiry2 from '../../../../graphql/query_stockByVariantAndExpiry2';
import { useToasts } from 'react-toast-notifications';

export const ExpiryModal = ({ onHide, show }) => {
    const { variantId, warehouseId, totalRequired, item_id, is_combo_item, currentData } = show;
    const { formatMessage } = useIntl();
    const [required, setRequired] = useState(false)
    const { addToast } = useToasts()
    const { data } = useQuery(query_stockByVariantAndExpiry2, { variables: { variantId, warehouseId, isOrder: true }, fetchPolicy: "no-cache" })
    const [changeOrderItemInventoryLocation] = useMutation(mutate_coChangeOrderItemInventoryLocation, { refetchQueries: ['findOrderDetail'] })

    const initialValues = useMemo(() => {
        const init = {}
        currentData?.forEach(d => {
            const key = d?.date_expiry
            init[`number-${key}`] = d?.quantity
            init[`check-${key}`] = true
        })
        return init
    }, [currentData])

    const dataTable = useMemo(() => {
        const _data = [];
        data?.stockByVariantAndExpiry?.forEach(d => {
            let total_stock_available = Number(d?.total_stock_available);
            if (isNaN(total_stock_available)) total_stock_available = 0;
            const idx = dayjs(d?.expired_at).unix()
            const _current = currentData?.find(_ => _?.date_expiry == idx)
            if (_current) {
                total_stock_available += _current?.quantity
            }
            _data.push({
                expired_at: idx,
                total_stock_available
            })
        })
        currentData?.forEach(d => {
            if (!data?.stockByVariantAndExpiry?.some(_ => dayjs(_?.expired_at).unix() == d?.date_expiry)) {
                _data.push({
                    expired_at: d?.date_expiry,
                    total_stock_available: d?.quantity
                })
            }
        })
        return _data
    }, [currentData, data?.stockByVariantAndExpiry])

    const [validateSchema, total] = useMemo(() => {
        const _schema = {}
        let total = 0;
        dataTable?.forEach((d) => {
            const idx = d?.expired_at
            let total_stock_available = d?.total_stock_available
            total += total_stock_available
            _schema[`number-${idx}`] = Yup
                .number()
                .nullable()
                .when(`check-${idx}`, (isActive, schema) => {
                    if (!!isActive) {
                        return Yup.number().required('Vui lòng nhập số lượng cần xuất')
                            .min(1, 'Số lượng cần xuất phải lớn hơn 0')
                            .max(total_stock_available, 'Số lượng cần xuất phải nhỏ hơn hoặc bằng Sẵn sàng bán')
                    }
                    return Yup.number().nullable()
                })
        })
        return [Yup.object().shape(_schema), total]
    }, [dataTable])

    const notEnough = total < totalRequired
    return (
        <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={validateSchema}
        >
            {({ values, validateForm, handleSubmit, setValues, setFieldValue }) => {
                const checkKeys = Object.keys(values).filter(k => k.includes("check-"))
                const isSelected = (checkKeys).length == dataTable.length && !checkKeys.some(k => !values[k])

                return <Modal
                    onHide={onHide}
                    show={show}
                    aria-labelledby="example-modal-sizes-title-lg"
                    centered
                    size='lg'
                >
                    <Modal.Header>
                        <h4>{formatMessage({ defaultMessage: 'Chọn hạn sử dụng' })}</h4>
                    </Modal.Header>
                    <Modal.Body className="overlay overlay-block cursor-default text-center">
                        <span style={{ lineHeight: "24px", display: "block", textAlign: "left" }}>{formatMessage({ defaultMessage: "Tổng số lượng xuất trong đơn:" })}&nbsp;{totalRequired}</span>
                        {!!notEnough ?
                            <span style={{ fontStyle: "italic" }}>{formatMessage({ defaultMessage: "Hàng hoá không thể đổi HSD do không đủ tồn" })}</span> :
                            <div className="mb-6">
                                <Table
                                    className="upbase-table"
                                    columns={[
                                        {
                                            title: <Checkbox
                                                inputProps={{
                                                    'aria-label': 'checkbox',
                                                }}
                                                size='checkbox-md'
                                                isSelected={isSelected}
                                                onChange={(e) => {
                                                    let _values = { ...values };
                                                    if (isSelected) {
                                                        dataTable.forEach(_ => {
                                                            const idx = _?.expired_at
                                                            _values[`number-${idx}`] = '';
                                                            _values[`check-${idx}`] = false;
                                                        })
                                                    }
                                                    else {
                                                        const c = {}
                                                        dataTable?.forEach((_) => {
                                                            const idx = _?.expired_at
                                                            _values[`check-${idx}`] = true;
                                                        })
                                                    }
                                                    setValues(_values)
                                                    if (required) setRequired(false)
                                                }}
                                            />,
                                            dataIndex: 'info',
                                            key: 'info',
                                            align: 'center',
                                            width: '10%',
                                            render: (_item, record) => {
                                                const key = record?.expired_at;
                                                return (
                                                    <div className="d-flex align-items-center">
                                                        <Checkbox
                                                            inputProps={{
                                                                'aria-label': 'checkbox',
                                                            }}
                                                            size='checkbox-md'
                                                            isSelected={!!values[`check-${key}`]}
                                                            onChange={(e) => {
                                                                setFieldValue(`check-${key}`, e.target.checked)
                                                                if (!e.target.checked) {
                                                                    setFieldValue(`number-${key}`, '')
                                                                }
                                                                if (required) setRequired(false)
                                                            }}
                                                        />
                                                    </div>
                                                )
                                            }
                                        },
                                        {
                                            title: formatMessage({ defaultMessage: 'Hạn sử dụng' }),
                                            dataIndex: 'expired_at',
                                            key: 'expired_at',
                                            align: 'center',
                                            width: '30%',
                                            render: (val, record) => {
                                                if (val == 0 || val == "0" || !val  ) return <span></span>;
                                                return <span>{dayjs.unix(val).format("DD/MM/YYYY")}</span>
                                            }
                                        },
                                        {
                                            title: formatMessage({ defaultMessage: 'Sẵn sàng bán' }),
                                            dataIndex: 'total_stock_available',
                                            key: 'total_stock_available',
                                            align: 'center',
                                            width: '30%',
                                        },
                                        {
                                            title: formatMessage({ defaultMessage: 'Số lượng cần xuất' }),
                                            dataIndex: '_',
                                            key: '_',
                                            align: 'center',
                                            width: '30%',
                                            render: (_item, record) => {
                                                const idx = record?.expired_at
                                                const key = `number-${idx}`
                                                if (!!values[`check-${idx}`])
                                                    return <div>
                                                        <Field
                                                            style={{ fontSize: '14px', textAlign: 'center' }}
                                                            type='number'
                                                            isCampaign
                                                            name={key}
                                                            onFocusChangeValue={(value) => {
                                                                if (required) setRequired(false)
                                                            }}
                                                            disabled={!values[`check-${idx}`]}
                                                            component={InputVertical}
                                                            placeholder=""
                                                        />
                                                    </div>
                                                return <div className='form-control' style={{ background: "#2121210f" }}></div>
                                            }
                                        }
                                    ]}
                                    data={dataTable}
                                    emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                        <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                                        <span className='mt-4'>{formatMessage({ defaultMessage: 'Không có dữ liệu' })}</span>
                                    </div>}
                                    tableLayout="auto"
                                    scroll={{ y: 350 }}
                                    sticky={{ offsetHeader: 0 }}
                                />
                            </div>
                        }

                        <span className='text-primary' style={{ lineHeight: "24px", display: "block", textAlign: "left" }}>{!!required && <>{formatMessage({ defaultMessage: "Tổng số lượng sản phẩm cần xuất phải bằng" })}&nbsp;{totalRequired}</>}</span>
                    </Modal.Body>
                    <Modal.Footer>
                        <div className='d-flex justify-content-end'>
                            <button onClick={onHide} className="btn btn-secondary mr-4" style={{ width: 150 }}>
                                {formatMessage({ defaultMessage: "Huỷ" })}
                            </button>
                            <button
                                onClick={async () => {
                                    if (notEnough) onHide()
                                    const totalError = await validateForm()
                                    if (Object.keys(totalError).length > 0) {
                                        handleSubmit();
                                    } else {
                                        let total = 0;
                                        const list_quantity_expired = []
                                        const selected_current_data = []
                                        dataTable?.forEach((d) => {
                                            const idx = d?.expired_at;
                                            if (!!values[`check-${idx}`]) {
                                                const _num = Number(values[`number-${idx}`]);
                                                total += _num
                                                list_quantity_expired.push({ expired_at: dayjs.unix(d?.expired_at).format("YYYY-MM-DD"), quantity: _num })
                                                selected_current_data.push({ date_expiry: idx, quantity: _num })
                                            }
                                        })

                                        if (total == totalRequired) {
                                            const { data: res } = await changeOrderItemInventoryLocation({
                                                variables: {
                                                    item_id,
                                                    list_quantity_expired,
                                                    is_combo_item,
                                                }
                                            })
                                            if (!!res?.coChangeOrderItemInventoryLocation) {
                                                if (!!res?.coChangeOrderItemInventoryLocation?.success) {
                                                    addToast(res?.coChangeOrderItemInventoryLocation?.message || formatMessage({ defaultMessage: "Cập nhật hạn sử dụng thành công" }), { appearance: "success" })
                                                }
                                                else {
                                                    addToast(res?.coChangeOrderItemInventoryLocation?.message || formatMessage({ defaultMessage: "Cập nhật hạn sử dụng thất bại" }), { appearance: "error" })
                                                }
                                            }
                                            else {
                                                addToast(formatMessage({ defaultMessage: "Cập nhật hạn sử dụng thất bại." }), { appearance: "error" })
                                            }
                                            onHide({
                                                item_id,
                                                is_combo_item,
                                                currentData: selected_current_data
                                            });
                                        }
                                        else {
                                            setRequired(true)
                                        }
                                    }
                                }} className="btn btn-primary mr-4" style={{ width: 150 }}>
                                {formatMessage({ defaultMessage: "Xác nhận" })}
                            </button>
                        </div>
                    </Modal.Footer>
                </Modal>
            }}
        </Formik>
    );
};