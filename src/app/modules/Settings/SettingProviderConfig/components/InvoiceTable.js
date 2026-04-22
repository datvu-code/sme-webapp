import { useIntl } from 'react-intl';
import RcTable from 'rc-table';
import React, { useCallback, useMemo, useState } from 'react'
import dayjs from 'dayjs';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import queryString from "querystring";
import { useHistory, useLocation } from "react-router-dom";
import { useToasts } from 'react-toast-notifications';
import { INVOICE_CATEGORY, INVOICE_CATEGORY_BKAV } from '../TemplateSettingProvider';
import ModalUpdateTemplate from '../dialogs/ModalUpdateTemplate';

const InvoiceTable = ({ dataStore, dataTable, system_code, onSetSchema }) => {
    const { formatMessage } = useIntl()
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const history = useHistory()
    const {addToast} = useToasts()
    const [showUpdate, setShowUpdate] = useState({show: false})

    const columns = [
            {
                title: formatMessage({ defaultMessage: 'Tên gian hàng' }),
                align: 'left',
                width: 200,
                render: (record, item) => {
                    const currentStore = dataStore?.find(item => item?.id == record?.store_id)
                    return (
                        <div>
                            {!!currentStore?.logoChannel && <img src={toAbsoluteUrl(`/media/logo_${currentStore?.connector_channel_code}.png`)} style={{ width: 15, height: 15, marginRight: 4 }} alt="" />}
                            {currentStore?.name}
                        </div>
                    )
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Loại hoá đơn' }),
                align: 'left',
                width: 200,
                render: (record, item) => {
                    const type = (system_code == 'bkav' ? INVOICE_CATEGORY_BKAV :INVOICE_CATEGORY)?.find(item => item?.value == record?.invoice_category)
                    return (
                        <div>{type?.label}</div>
                    )
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Ký hiệu' }),
                align: 'left',
                width: 200,
                render: (record, item) => {
                    return (
                        <div>{record?.symbol_code}</div>
                    )
                }
            },
            {
                title: formatMessage({ defaultMessage: 'Thao tác' }),
                align: 'center',
                width: 200,
                render: (record, item) => {
                    return (
                        <span 
                            className='text-primary'
                            style={{
                                cursor: params?.editable ? 'not-allowed' : 'pointer'
                            }}
                            onClick={() => {
                                if(params?.editable) {
                                    return
                                }
                                setShowUpdate({
                                    show: true,
                                    store: record
                                })
                            }}
                        >{formatMessage({defaultMessage: 'Chỉnh sửa'})}</span>
                    )
                }
            }
        ]

    return (
        <div className='mt-6'>
            {showUpdate?.show && <ModalUpdateTemplate 
                show={showUpdate?.show}
                onHide={() => {
                    setShowUpdate({show: false})
                }}
                onConfirm={() => {
                    setShowUpdate({show: false})
                }}
                store={showUpdate?.store}
                onSetSchema={onSetSchema}
                system_code={system_code}
            />}
            <RcTable
                className="upbase-table"
                columns={columns}
                data={dataTable}
                emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                    <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
                    <span className='mt-4'>{formatMessage({ defaultMessage: 'Không có dữ liệu' })}</span>
                </div>}
                tableLayout="auto"
                sticky={{ offsetHeader: 43 }}
            />
        </div>
    )
}

export default InvoiceTable