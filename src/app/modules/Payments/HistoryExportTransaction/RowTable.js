import React, { useCallback, useMemo, useState } from 'react'
import { formatNumberToCurrency } from '../../../../utils'
import dayjs from 'dayjs'
import { useIntl } from 'react-intl'
import { AssignmentOutlined, AssignmentReturned } from '@material-ui/icons'
import { useToasts } from "react-toast-notifications";
import { useMutation } from '@apollo/client'
import mutate_pRetryExport from '../../../../graphql/mutate_pRetryExport'

const STATUS_CODE = {
    WAITING: 0,
    DONE: 1,
    FAILED: 2,
}
const RowTable = ({ banks, item }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts();
    const [showAll, setShowAll] = useState(false)
    const viewBanks = useMemo(() => {
        const list_bank = item?.bank_account_ids || []
        if (banks.length == 0 || !item?.bank_account_ids?.length) {
            return "Tất cả ngân hàng"
        }
        const selectBankFromItem = banks?.flatMap(bank => {
            if (list_bank?.includes(bank?.id)) {
                return bank
            }
            return []
        })
        const viewBank = selectBankFromItem?.map(bank => (
            <div key={bank?.id} className="mt-2 mb-2">
                <img src={bank?.bank?.logo} style={{ width: 20, height: 20, marginRight: 8 }} alt='' />
                <span>{bank?.bank?.name}</span>
            </div>
        ))
        if (selectBankFromItem?.length == 1) {
            return viewBank
        }
        if (selectBankFromItem?.length > 1 && !showAll) {
            return (
                <>
                    <div className="mt-2 mb-2" > <AssignmentOutlined /> {formatMessage({ defaultMessage: 'Nhiều ngân hàng' })}</div>
                    <span className='text-primary' role='button' onClick={e => { setShowAll(true) }}>{formatMessage({ defaultMessage: 'Xem thêm' })}</span>
                </>
            )
        }
        return (
            <>
                {viewBank}
                <span className='text-primary' role='button' onClick={e => setShowAll(false)}>
                    {formatMessage({ defaultMessage: 'Thu gọn' })}
                </span>
            </>
        )

    }, [item, showAll, banks])

    const status = {
        [STATUS_CODE.WAITING]: formatMessage({ defaultMessage: "Đang xử lý" }),
        [STATUS_CODE.DONE]: formatMessage({ defaultMessage: "Thành công" }),
        [STATUS_CODE.FAILED]: formatMessage({ defaultMessage: "Thất bại" }),
    }

    const dowloadFile = useCallback(() => {
        fetch(item?.link_file_export).then((response) => {
            response.blob().then((blob) => {
                const fileURL =window.URL.createObjectURL(blob) 
                let alink = document.createElement("a");
                alink.href = fileURL;
                alink.download = item?.file_name;
                alink.click();
            });
        })
    }, [item])


    const [pRetryExport, { loading: retryLoading }] = useMutation(
        mutate_pRetryExport, {
        variables: { job_tracking_export_id: item?.id },
        onCompleted: (data) => {
            if (!!data?.pRetryExport?.success) {
                addToast(data?.pRetryExport.message || 'Thử lại thành công', { appearance: "success" });
                return
            }
            addToast(data?.pRetryExport.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra' }), { appearance: "error" });
        },
        awaitRefetchQueries: true,
        refetchQueries: ['pGetJobTrackingExport']
    });
    return (
        <tr>
            <td>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {viewBanks}
                </div>
            </td>
            <td>{formatMessage({ defaultMessage: `Từ {timeFrom} đến {timeTo}` }, { timeFrom: dayjs(item?.time_from).format("DD/MM/YYYY"), timeTo: dayjs(item?.time_to).format("DD/MM/YYYY") })}</td>
            <td className='text-center'>{formatNumberToCurrency(item?.total_record)}</td>
            <td className='text-center'>{item?.created_at ? dayjs(item?.created_at).format("DD/MM/YYYY HH:mm") : ''}</td>
            <td className='text-center'>{status[item?.status]}</td>
            <td className='text-center'>
                {item?.status == STATUS_CODE.DONE ? (
                    <button onClick={(e) => {
                        e.stopPropagation()
                        dowloadFile()
                    }} className="btn btn-primary">
                        <AssignmentReturned /> {formatMessage({ defaultMessage: "Tải file" })}
                    </button>
                ) :
                    item?.status == STATUS_CODE.FAILED ?
                        retryLoading ? <span className="spinner spinner-primary"></span> :
                            <span role="button" className='text-primary' onClick={async () => { await pRetryExport() }}>Thử lại</span> : ''}
            </td>
        </tr>
    )
}

export default RowTable