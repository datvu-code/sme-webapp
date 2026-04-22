import React, { memo, useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import query_scGetPackages from "../../../../../graphql/query_scGetPackages";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import dayjs from "dayjs";
import query_coGetShippingCarrierFromListPackage from "../../../../../graphql/query_coGetShippingCarrierFromListPackage";
import Select from 'react-select'
import Table from 'rc-table';
import {Modal} from 'react-bootstrap'
import makeAnimated from 'react-select/animated';
import { useIntl } from "react-intl";

const animatedComponents = makeAnimated();

const STATUS_ORDER_PACK = {
    "pending": 'Chờ duyệt',
    "waiting_for_packing": 'Chờ đóng gói',
    "wait_shipping_carrier": 'Chờ phân bổ ĐVVC',
    "packing": 'Đang đóng gói',
    "packed": 'Chờ lấy hàng',
    "error_seller": 'Khác',
    "error_warehouse": 'Khác',
    "shipped": 'Đã giao cho người mua ',
    "completed": 'Hoàn thành',
    "cancelled": 'Huỷ',
    "in_cancel": 'Chờ xử lý hủy',
    "not_warehouse": 'Khác',
    "shipping": 'Đã giao cho ĐVVC',
};

const PackStatusName = (packStatus, statusOrder, isWaitShippingCarrier = false) => {
    let pack_status = 'other'

    if (statusOrder == 'PENDING') {
        pack_status = 'pending'
    }

    if (packStatus == 'pending') {
        pack_status = 'waiting_for_packing'
    }

    if (packStatus == 'packing') {
        pack_status = 'packing'
    }

    if (packStatus == 'packed') {
        pack_status = 'packed'
    }

    if (packStatus == 'shipping') {
        pack_status = 'shipping'
    }

    if (packStatus == 'shipped') {
        pack_status = 'shipped'
    }

    if (packStatus == 'completed') {
        pack_status = 'completed'
    }

    if (packStatus == 'cancelled') {
        pack_status = 'cancelled'
    }

    if (packStatus == 'in_cancel') {
        pack_status = 'in_cancel'
    }

    if (isWaitShippingCarrier) {
        pack_status = 'wait_shipping_carrier'
    }

    let status = STATUS_ORDER_PACK[pack_status];

    return { status: status, pack_status: pack_status };
};
const ModalOrderList = ({
    open,
    onHide,
    title,
    dataModal,
    type
}) => {
    const {formatMessage} = useIntl()

    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)
    const [search, setSearch] = useState('')
    const [shippingCarrier, setShippingCarrier] = useState([])
    const [mode, setMode] = useState('order');
    const { data: dataStores } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network'
    });
    const { data, loading } = useQuery(query_scGetPackages, {
        variables: {
            page: page,
            per_page: pageSize,
            search: {
                is_connected: 1,
                search_type: 'ref_order_id',
                ...(!!shippingCarrier?.length ? { shipping_unit: shippingCarrier } : {}),
                ...(type == 'SLA' ? { list_status: ['packing', 'packed', 'ready_to_ship'] } : {}),
                ...dataModal,
                q: search || null
            }
        },
        fetchPolicy: 'cache-and-network'
    })

    const { data: dataShippingCarrier, loading: loadingDataShippingCarrier } = useQuery(query_coGetShippingCarrierFromListPackage, {
        variables: {
            search: {
                is_connected: 1,
                ...(type == 'SLA' ? { list_status: ['packing', 'packed', 'ready_to_ship'] } : {}),
                ...dataModal,
            }
        },
        fetchPolicy: 'cache-and-network'
    })

    const storeList = useMemo(() => {
        const stores = dataStores?.sc_stores?.map(store => {
            const channel = dataStores?.op_connector_channels?.find(cn => cn?.code == store?.connector_channel_code);
            return {
                ...store,
                channel,
                value: store?.id,
                label: store?.name
            }
        })
        return stores || []
    }, [dataStores]);


    const columns = useMemo(() => {
        return [
            {
                title: 'Mã đơn hàng',
                dataIndex: 'sme',
                width: 180,
                key: 'id',
                render: (item, record) => {
                    return <span>{record?.order?.ref_id}</span>
                },
                align: 'left',
                fixed: true
            },
            {
                title: 'Gian hàng',
                dataIndex: 'id',
                width: 100,
                key: 'id',
                render: (item, record) => {
                    const store = storeList?.find(op => op?.value == record?.order?.store_id);
                    return <div className="d-flex align-items-center justify-content-start" style={{ maxWidth: 200, gap: 4 }} >
                        <img src={store?.channel?.logo_asset_url} style={{ width: 16, height: 16, borderRadius: 4 }} />
                        <p ellipsis style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{store?.label}</p>
                    </div>
                },
                align: 'center',
            },

            {
                title: 'Ngày tạo đơn',
                dataIndex: 'gmvAmount',
                width: 200,
                key: 'id',
                render: (item, record) => {
                    return <p >{record?.created_at}</p>
                },
                align: 'center',
            },
            {
                title: 'Ngày giao hàng cho ĐVVC',
                dataIndex: 'nmvAmount',
                width: 200,
                key: 'id',
                render: (item, record) => {
                    return <p >{record?.order?.shipped_at ? dayjs(record?.order?.shipped_at * 1000).format('DD/MM/YYYY') : '--'}</p>
                },
                align: 'center',
            },
            {
                title: 'ĐVVC',
                dataIndex: 'nmvAmount',
                width: 150,
                key: 'id',
                render: (item, record) => {
                    return <p >{record?.shipping_carrier || '--'}</p>
                },
                align: 'center',
            },
            {
                title: 'Hạn giao',
                dataIndex: 'nmvAmount',
                width: 200,
                key: 'id',
                render: (item, record) => {
                    return <p >{record?.order?.tts_expired ? dayjs(record?.order?.tts_expired * 1000).format('DD/MM/YYYY') : '--'}</p>
                },
                align: 'center',
            },
            {
                title: 'Trạng thái đơn ',
                dataIndex: 'order',
                width: 150,
                key: 'id',
                render: (item, record) => {
                    const { status, pack_status } = PackStatusName(
                        record?.order?.logisticsPackages[0]?.pack_status,
                        record?.order?.status,
                        record?.order?.logisticsPackages[0]?.pack_status == 'pending' && !!record?.order?.shipment_param_need_load
                    )
                    return <p style={{ color: "#ff5629" }} >{status}</p>
                },
                align: 'center',
            },
        ]
    }, [storeList]);
    useMemo(() => {
        if (['Thông tin đơn lỗi kho', 'Thông tin đơn lỗi sàn']?.includes(title)) {
            columns?.push({
                title: 'Mã lỗi ',
                dataIndex: 'order',
                width: 200,
                key: 'id',
                render: (item, record) => {

                    return <p>{record?.connector_channel_error || record?.warehouse_error_message}</p>
                },
                align: 'center',
            })
        }
    }, [title])

    const optionShippingCarrier = useMemo(() => {
        return dataShippingCarrier?.coGetShippingCarrierFromListPackage?.success ? dataShippingCarrier?.coGetShippingCarrierFromListPackage?.data?.map(item => {
            return {
                label: item?.shipping_carrier,
                value: item?.shipping_carrier
            }
        }) : []
    }, [dataShippingCarrier])
    return (
        <Modal
            show={open}
            // aria-labelledby="example-modal-sizes-title-lg"
            dialogClassName="modal-70w"
            style={{width: '70%', maxWidth: 'unset !important'}}
            centered
            onHide={onHide}
        >
                <p><strong>{title}</strong></p>
                {type == 'SLA' && <div id="sla-container" style="display: flex; flex-direction: column; margin-bottom: 8px; margin-top: 8px;">
                    <label>
                        <input type="radio" name="mode" onchange={() => setMode('order')} checked={mode == 'order'} /> Theo đơn hàng
                    </label>
                    <label>
                        <input type="radio" name="mode" onchange={() => setMode('shipping_carrier')} checked={mode == 'shipping_carrier'}/> Theo ĐVVC
                    </label>
                    </div>}
                {mode != 'shipping_carrier' && <div style={{ marginTop: 10 }} className="d-flex justify-content-between">
                    <input
                        type="text"
                        className="form-control"
                        placeholder={'Tìm kiếm mã đơn hàng'}
                        style={{ width: '30%' }}
                       
                        value={search || ""}
                        onChange={(e) => {
                            setSearch(e.target.value);
                        }}
                        onKeyDown={(e) => {
                            if (e.keyCode == 13) {
                                setSearch(value);
                                setPage(1);
                            }
                        }}
                    />
                    <Select
                        options={optionShippingCarrier}
                        className='w-100 select-report-custom'
                        placeholder='Sàn'
                        components={animatedComponents}
                        isClearable
                        isMulti
                        value={shippingCarrier}
                        onChange={(values) => setShippingCarrier(values)}
                    />
                </div>}
                    {mode != 'shipping_carrier' && <><Table
                        className="upbase-table"
                        data={data?.scGetPackages}
                        columns={columns}
                        bordered
                        style={{ marginTop: 20, marginBottom: 20 }}
                    />
                        {/* {!!data?.scPackageAggregate?.count && <Pagination
                            pageSizeOptions={[5, 10, 15]}
                            defaultPageSize={5}
                            total={data?.scPackageAggregate?.count}
                            current={page}
                            onChange={(page, pageSize) => {
                                setPage(page)
                                setPageSize(pageSize)
                            }}
                            showSizeChanger
                            showTotal={(total) => {
                                return `Hiển thị ${(page - 1) * 5 + 1} - ${(page - 1) * 5 + data?.scGetPackages?.length} của ${total}`
                            }}
                        />} */}
                        </>}
                    {mode == 'shipping_carrier' && <Table
                        className="upbase-table"
                        data={dataShippingCarrier?.coGetShippingCarrierFromListPackage?.data}
                        columns={[
                            {
                                title: 'Tên Đơn vị vận chuyển',
                                dataIndex: 'sme',
                                width: 180,
                                key: 'id',
                                render: (item, record) => {
                                    return <Text>{record?.shipping_carrier}</Text>
                                },
                                align: 'left',
                                fixed: true
                            },
                            {
                                title: 'Số lượng đơn hàng',
                                dataIndex: 'sme',
                                width: 180,
                                key: 'id',
                                render: (item, record) => {
                                    return <Text>{record?.number_package}</Text>
                                },
                                align: 'right',
                                fixed: true
                            }
                        ]}
                        style={{ marginTop: 20, marginBottom: 20 }}
                        scroll={{ x: 'max-content' }}
                    />}
                    <div className="d-flex justify-content-center">
                        <button
                            onClick={onHide}
                            className="btn btn-primary"
                            style={{ width: 150 }}
                        >
                            {formatMessage({ defaultMessage: "Hủy" })}
                        </button>
                    </div>
        </Modal>
    )
};

export default ModalOrderList;