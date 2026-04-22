import { useMutation, useQuery } from '@apollo/client';
import React, { useState } from 'react'
/* eslint-disable */
import Modal from 'react-bootstrap/Modal';
import { useIntl } from 'react-intl';
import Table from 'rc-table';
import query_coGetSmeWarehouseByScore from '../../../../graphql/query_coGetSmeWarehouseByScore';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import mutate_coChangeSmeWarehouseByPackage from '../../../../graphql/mutate_coChangeSmeWarehouseByPackage';
import { useToasts } from 'react-toast-notifications';
/* eslint-disable */
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import dayjs from 'dayjs';
import { useFormikContext } from 'formik';
import { ORDER_V2_KEYS } from '../order-v2/scripts';

const COLOR_EXCELLENT = "rgb(76,161,84)"
const COLOR_GOOD = "rgb(193,141,48)"
const COLOR_BAD = "rgb(217,98,43)"


export const SelectWarehouseModal = ({ orderId, onHide, show, currentWHid, smeWarehouses, package_id, setMessageSelectSmeWarehouseByPackage }) => {
    const { formatMessage } = useIntl();
    const [selectedId, setSelectedId] = useState(0)
    const [text, searchText] = useState('')
    const [whs, setWhs] = useState([])
    const { addToast } = useToasts();

    const { setFieldValue } = useFormikContext();

    const ADAP_RATE = [
        {
            color: COLOR_EXCELLENT,
            label: formatMessage({ defaultMessage: "90-100: Tương thích cao" })
        },
        {
            color: COLOR_GOOD,
            label: formatMessage({ defaultMessage: "70-89: Tương thích khá" })
        },
        {
            color: COLOR_BAD,
            label: formatMessage({ defaultMessage: "<70: Cần cải thiện" })
        }
    ]
    const [mutate] = useMutation(mutate_coChangeSmeWarehouseByPackage,
        {
            awaitRefetchQueries: true,
            onCompleted: (data) => {
                if (data?.coChangeSmeWarehouseByPackage?.success) {
                    // addToast(formatMessage({ defaultMessage: "Sửa kho thành công" }), { appearance: 'success' })
                    const wh = whs.find(_ => _?.sme_warehouse_id == selectedId)
                    setMessageSelectSmeWarehouseByPackage(`Đơn hàng đã được điều phối sang kho ${wh?.name}`)
                } else {
                    addToast(data?.coChangeSmeWarehouseByPackage?.message || formatMessage({ defaultMessage: "Sửa kho thất bại" }), { appearance: 'error' })
                }
            }, onError: () => {
                addToast(formatMessage({ defaultMessage: "Sửa kho thất bại!" }), { appearance: 'error' })
            },
            // refetchQueries: ['findOrderDetail']
        })

    const { loading } = useQuery(query_coGetSmeWarehouseByScore,
        {
            variables: {
                order_id: orderId
            },
            onCompleted: (data) => {
                if (data?.coGetSmeWarehouseByScore?.data?.some(_ => _?.sme_warehouse_id == currentWHid))
                    setSelectedId(currentWHid)

                const _whs = (data?.coGetSmeWarehouseByScore?.data ?? [])
                    ?.map(wh => {
                        let _d = smeWarehouses?.find(_ => _?.id == wh?.sme_warehouse_id);
                        return {
                            ...wh,
                            code: _d?.code
                        }
                    })
                setWhs(_whs)
            }
        })

    const columns = [
        {
            title: formatMessage({ defaultMessage: 'Chọn thông tin kho' }),
            dataIndex: 'info',
            key: 'info',
            align: 'left',
            width: '30%',
            render: (_item, record, index) => {
                return (
                    <div className="d-flex align-items-center">
                        <label key={`item--${index}`} className="radio mr-4">
                            <input
                                type="radio"
                                checked={selectedId == record?.sme_warehouse_id}
                                onChange={async (e) => {
                                    setSelectedId(record?.sme_warehouse_id)
                                }}
                            />
                            <span></span>
                        </label>
                        <div>
                            <div className="d-flex align-items-center" style={{ fontWeight: 600 }}>
                                {record?.name}
                                {index == 0 && <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill={COLOR_EXCELLENT} class="bi bi-patch-check ml-2" viewBox="0 0 16 16">
                                    <path fill-rule="evenodd" d="M10.354 6.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7 8.793l2.646-2.647a.5.5 0 0 1 .708 0" />
                                    <path d="m10.273 2.513-.921-.944.715-.698.622.637.89-.011a2.89 2.89 0 0 1 2.924 2.924l-.01.89.636.622a2.89 2.89 0 0 1 0 4.134l-.637.622.011.89a2.89 2.89 0 0 1-2.924 2.924l-.89-.01-.622.636a2.89 2.89 0 0 1-4.134 0l-.622-.637-.89.011a2.89 2.89 0 0 1-2.924-2.924l.01-.89-.636-.622a2.89 2.89 0 0 1 0-4.134l.637-.622-.011-.89a2.89 2.89 0 0 1 2.924-2.924l.89.01.622-.636a2.89 2.89 0 0 1 4.134 0l-.715.698a1.89 1.89 0 0 0-2.704 0l-.92.944-1.32-.016a1.89 1.89 0 0 0-1.911 1.912l.016 1.318-.944.921a1.89 1.89 0 0 0 0 2.704l.944.92-.016 1.32a1.89 1.89 0 0 0 1.912 1.911l1.318-.016.921.944a1.89 1.89 0 0 0 2.704 0l.92-.944 1.32.016a1.89 1.89 0 0 0 1.911-1.912l-.016-1.318.944-.921a1.89 1.89 0 0 0 0-2.704l-.944-.92.016-1.32a1.89 1.89 0 0 0-1.912-1.911z" />
                                </svg>}
                            </div>
                            <div style={{ color: "#575757" }}>{formatMessage({ defaultMessage: 'Mã kho:' })}{record?.code}</div>
                        </div>
                    </div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Địa chỉ' }),
            dataIndex: 'address',
            key: 'address',
            align: 'left',
            width: '30%',
            render: (_item, record) => {
                return <span>{record?.address}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Điểm phù hợp' }),
            dataIndex: 'score',
            key: 'score',
            align: 'left',
            width: '20%',
            render: (_item, record, index) => {
                return <span style={{ color: record?.score > 89 ? COLOR_EXCELLENT : record?.score > 69 ? COLOR_GOOD : COLOR_BAD, fontWeight: 600 }} className="d-flex align-items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-star mr-2" viewBox="0 0 16 16">
                        <path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z" />
                    </svg>
                    {record?.score}
                </span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Lịch sử điều phối' }),
            dataIndex: 'time',
            key: 'time',
            align: 'left',
            width: '20%',
            render: (_item, record, index) => {
                if (!!record?.routing_at)
                    return <div>
                        <div>{formatMessage({ defaultMessage: "Đã điều phối" })}</div>
                        <div>{dayjs(record?.routing_at).format('HH:mm DD/MM/YYYY')}</div>
                    </div>
                return <div>{formatMessage({ defaultMessage: "Chưa điều phối" })}</div>
            }
        }
    ];

    return (
        <Modal
            onHide={onHide}
            show={show}
            aria-labelledby="example-modal-sizes-title-lg"
            centered
            size='lg'
        >
            <Modal.Body className="overlay overlay-block cursor-default text-center">
                <div className="mb-6">
                    <div className='d-flex justify-content-between align-items-center'>
                        <h4>{formatMessage({ defaultMessage: 'Chọn kho' })}
                            <OverlayTrigger
                                placement='bottom'
                                overlay={
                                    <Tooltip>
                                        <div className='d-flex flex-column align-items-start' style={{ maxWidth: "256px" }}>
                                            <strong className='py-2'>{formatMessage({ defaultMessage: 'Chọn kho theo chỉ số phù hợp' })}</strong>
                                            <span style={{ color: "#575757", fontWeight: 500, textAlign: 'left' }}>
                                                {formatMessage({ defaultMessage: "Chỉ số này đánh giá mức độ phù hợp của kho với đơn hàng dựa trên:" })}
                                            </span>
                                            <ul className='pl-4 pt-2' style={{ color: "#575757" }}>
                                                <li>{formatMessage({ defaultMessage: "Tồn kho đáp ứng xử lý đơn" })}</li>
                                                <li>{formatMessage({ defaultMessage: "Địa chỉ gần với người mua" })}</li>
                                            </ul>

                                            {ADAP_RATE.map((ar, index) => {
                                                return <div className='d-flex align-items-center' style={{ fontWeight: 500 }}>
                                                    <div style={{ background: ar.color, width: 12, height: 12, borderRadius: 12, marginRight: 6 }} />
                                                    {ar.label}
                                                </div>
                                            })}
                                        </div>
                                    </Tooltip>
                                }
                            >
                                <span className='ml-2' style={{ cursor: 'pointer' }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-info-circle" viewBox="0 0 16 16">
                                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                        <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                                    </svg>
                                </span>
                            </OverlayTrigger>
                        </h4>
                        <div onClick={() => { onHide(); }} style={{ cursor: 'pointer' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x-lg" viewBox="0 0 16 16">
                                <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
                            </svg>
                        </div>
                    </div>
                    <div className="col-4 input-icon px-0 py-4" style={{ height: 'fit-content' }} >
                        <input
                            type="text" className="form-control"
                            placeholder={formatMessage({ defaultMessage: "Tìm theo tên kho hoặc mã kho..." })}
                            onBlur={(e) => {
                                searchText(e.target.value)
                            }}
                            defaultValue={''}
                            onKeyDown={e => {
                                if (e.keyCode == 13) {
                                    searchText(e.target.value)
                                }
                            }}
                        />
                        <span><i className="flaticon2-search-1 icon-md ml-6"></i></span>
                    </div>
                    <Table
                        className="upbase-table"
                        columns={columns}
                        data={whs.filter(_ => {
                            if (!searchText) return true;
                            return _?.name?.includes(text) || _?.code?.includes(text)
                        })}
                        emptyText={
                            loading ? <div className='d-flex justify-content-center align-items-center my-10'>
                                <span className="spinner spinner-primary"></span>
                            </div> :
                                <div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                    <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
                                    <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có kho nào' })}</span>
                                </div>}
                        tableLayout="auto"
                        scroll={{ y: 350 }}
                        sticky={{ offsetHeader: 0 }}
                    />
                </div>
                <div className='d-flex justify-content-end'>
                    <button onClick={onHide} className="btn btn-secondary mr-4" style={{ width: 150 }}>
                        {formatMessage({ defaultMessage: "Huỷ" })}
                    </button>
                    <button
                        disabled={!selectedId}
                        onClick={() => {
                            setFieldValue(ORDER_V2_KEYS.sme_warehouse_step1, smeWarehouses.find(_ => _?.id == selectedId))
                            mutate({ variables: { sme_warehouse_id: selectedId, package_id: +package_id } })
                            onHide();
                        }} className="btn btn-primary mr-4" style={{ width: 150 }}>
                        {formatMessage({ defaultMessage: "Xác nhận" })}
                    </button>
                </div>
            </Modal.Body>
        </Modal>
    );
};