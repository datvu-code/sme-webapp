import React, { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import Select from 'react-select'
import query_crmGetTag from '../../../../../../graphql/query_crmGetTag';
import { useLazyQuery, useQuery } from '@apollo/client';
import { EyeIcon } from '../../promotion-icon';
import { Checkbox } from '../../../../../../_metronic/_partials/controls';
import { Modal } from 'react-bootstrap';
import Table from 'rc-table';
import { TooltipWrapper } from '../../../../Finance/payment-reconciliation/common/TooltipWrapper';
import PaginationModal from '../../../../../../components/PaginationModal';
import { CloseIcon } from '../../../../Order/order-v2/Icon';
import { get_crm_tag_option } from '../../promotion-helper';
import query_crmGetCustomersUnified2 from '../../../../../../graphql/query_crmGetCustomersUnified2';

const AddCustomerByTag = ({ show, listTagSelected, setListTagSelected, customer_data }) => {
    const [selected, setSelected] = useState([])
    const { formatMessage } = useIntl()
    const [showCustomersByTag, setShowCustomerByTag] = useState(null)
    const [getCrmTag, { data, loading }] = useLazyQuery(query_crmGetTag)

    useEffect(() => {
        setSelected(customer_data)// khi mở lại popup thì cần fill lại các options đã chọn
    }, [customer_data])

    const options = useMemo(() => {
        return (data?.crmGetTag || [])?.map(_ => get_crm_tag_option(_))
    }, [data])

    if (!show) return null
    return (
        <>
            <Select
                closeMenuOnSelect={false}
                isMulti
                options={options}
                isLoading={loading}
                isClearable={false}
                styles={{
                    multiValue: (base) => ({
                        ...base,
                        display: "none",
                    }),
                }}
                placeholder={formatMessage({ defaultMessage: "Chọn tag" })}
                onFocus={() => {
                    getCrmTag({ variables: {}, fetchPolicy: "cache-first" })
                }}
                onChange={(v) => {
                    setListTagSelected(v);
                    setSelected(v);
                }}
            />
            <div style={{ maxHeight: "400px", overflow: "scroll" }}>
                {selected.map((tag, index) => {
                    return <div key={index}
                        style={{ borderBottom: "1px solid #00000026" }}
                        className='px-5 py-4 cursor-pointer d-flex align-items-center'
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#FF56291A" }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "#fff" }}
                    >
                        <Checkbox
                            size='checkbox-sm'
                            isSelected={listTagSelected.some(s => s?.value == tag?.value)}
                            onChange={(e) => {
                                if (e.target.checked) {
                                    setListTagSelected(prev => prev.concat(tag))
                                }
                                else {
                                    setListTagSelected(prev => prev.filter(p => p?.value != tag?.value))
                                }
                            }}
                            disabled={false} // chú ý field này ở màn sửa
                        />
                        <div className='d-flex align-items-center justify-content-between ml-4 w-100' style={{ fontSize: 13 }}>
                            <span className='line-clamp-single' style={{ maxWidth: "400px" }}>{tag?.label}</span>
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Xem danh sách" })}>
                                <div>
                                    <EyeIcon onClick={() => {
                                        setShowCustomerByTag(tag?.value);
                                    }} />
                                </div>
                            </TooltipWrapper>
                        </div>
                    </div>
                })}
            </div>
            {!!showCustomersByTag && <CustomerByTag show={showCustomersByTag} onHide={() => {
                setShowCustomerByTag(false)
            }} />}
        </>
    )
}

const CustomerByTag = ({ show, onHide }) => {
    const { formatMessage } = useIntl()
    const [page, setPage] = useState(1)
    const limit = 25;
    const { data: dataCustomers } = useQuery(query_crmGetCustomersUnified2, {
        variables: {
            search: {
                list_tag: [show]
            },
            page,
            per_page: limit
        }
    });

    const [dataTable, total] = useMemo(() => {
        return [dataCustomers?.crmGetCustomersUnified?.customers || [], dataCustomers?.crmGetCustomersUnified?.total || 0]
    }, [dataCustomers])
    const totalPage = Math.ceil(total / limit);

    return (
        <Modal size='lg' show={show} onHide={() => { onHide() }}>
            <Modal.Header>
                <Modal.Title>{formatMessage({ defaultMessage: "Danh sách khách hàng" })}</Modal.Title> <CloseIcon onClick={() => { onHide() }} />
            </Modal.Header>
            <Modal.Body style={{ height: 600 }}>
                <Table
                    columns={[
                        {
                            title: "ID",
                            dataIndex: 'id',
                            key: 'id',
                            width: "15%",
                            align: 'left',
                        },
                        {
                            title: formatMessage({ defaultMessage: 'Tên khách hàng' }),
                            dataIndex: 'name',
                            key: 'name',
                            width: "60%",
                            align: 'left',
                        },
                        {
                            title: formatMessage({ defaultMessage: 'Số điện thoại' }),
                            dataIndex: 'phone',
                            key: 'phone',
                            width: "25%",
                            align: 'center',
                        }
                    ]}
                    data={dataTable}
                    emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                        <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}</span>
                    </div>}
                    scroll={{ y: "480px" }}
                    className="upbase-table"
                />
                <PaginationModal
                    page={page}
                    totalPage={totalPage}
                    limit={limit}
                    totalRecord={total}
                    count={dataTable?.length}
                    onPanigate={(page) => setPage(page)}
                    emptyTitle={formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}
                />
            </Modal.Body>
            <Modal.Footer className='jusitfy-content-end'>
                <button className='btn btn-secondary w-100px' onClick={() => { onHide() }}>{formatMessage({ defaultMessage: "Đóng" })}</button>
            </Modal.Footer>
        </Modal>
    )
}

export default AddCustomerByTag