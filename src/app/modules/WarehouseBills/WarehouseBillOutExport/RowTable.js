import React, { useCallback, useMemo, useState } from 'react'
import { formatNumberToCurrency } from '../../../../utils'
// import mutate_cfRetryExportSettlement from '../../../../graphql/mutate_cfRetryExportSettlement'
import dayjs from 'dayjs'
import { useIntl } from 'react-intl'
import { AssignmentOutlined, AssignmentReturned } from '@material-ui/icons'
import { saveAs } from "file-saver";
import { useToasts } from "react-toast-notifications";
import { useMutation } from '@apollo/client'
import mutate_warehouseRetryRequestExportBill from '../../../../graphql/mutate_warehouseRetryRequestExportBill'
import { replace } from 'lodash'

const RowTable = ({ channels, item, stores }) => {
  const { formatMessage } = useIntl()
  const { addToast } = useToasts();
  const [showAll, setShowAll] = useState(false)

  
  const viewStores = useMemo(() => {
    if (item?.filter?.stores?.length == 0) {
      return "Tất cả gian hàng"
    }
    const listStore = item?.filter?.stores?.map((store, idx) => {
      const selectedStore = stores?.find(item => item?.id == store)
      let channel = channels?.find(channel => channel?.code == selectedStore?.connector_channel_code)
      return {
        ...selectedStore,
        logo: channel?.logo_asset_url,
      }
    })
    const viewStore = listStore?.map(store => (
      <div key={store?.id} className="mt-2 mb-2">
        <img src={store?.logo} style={{ width: 20, height: 20, marginRight: 8 }} alt='' />
        <span>{store?.name}</span>
      </div>
    ))
    if (listStore?.length == 1) {
      return viewStore
    }
    if (listStore?.length > 1 && !showAll) {
      return (
        <>
          <div className="mt-2 mb-2" > <AssignmentOutlined /> {formatMessage({ defaultMessage: 'Nhiều gian hàng' })}</div>
          <span className='text-primary' role='button' onClick={e => { setShowAll(true) }}>{formatMessage({ defaultMessage: 'Xem thêm' })}</span>
        </>
      )
    }
    return (
      <>
        {viewStore}
        <span className='text-primary' role='button' onClick={e => setShowAll(false)}>
          {formatMessage({ defaultMessage: 'Thu gọn' })}
        </span>
      </>
    )

  }, [item, showAll, channels, stores])

  const STATUS_CODE = {
    WAITING: 'new',
    DONE: 'done',
    FAILED: 'error',
  }

  const [cfRetryExportBill, { loading: retryLoading }] = useMutation(mutate_warehouseRetryRequestExportBill, {
    awaitRefetchQueries: true,
    refetchQueries: ['warehouse_bill_export_histories', 'warehouse_bill_export_histories_aggregate'],
    variables: { id: item.id },
    onCompleted: (data) => {
        if (!!data?.warehouseRetryRequestExportBill?.success) {
            addToast(data?.warehouseRetryRequestExportBill.message || '', { appearance: "success" });
            return
        }
        addToast(data?.warehouseRetryRequestExportBill.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra' }), { appearance: "error" });
    }
});

  const PROTOCOL_OUT = [
    {
        value: 0,
        label: formatMessage({defaultMessage: 'Xuất kho bán hàng'}),
    },
    {
        value: 1,
        label: formatMessage({defaultMessage:'Xuất kho thủ công'}),

    },
    {
        value: 2,
        label: formatMessage({defaultMessage: 'Xuất kho chuyển kho'}),
    },
];

  const DIFFERENCE_CODE = {
    ALL: 0,
    ABNORMAL: 2,
    BALANCE: 1,
  }

  const status_diffeerence = {
    [DIFFERENCE_CODE.ALL]: formatMessage({ defaultMessage: "Tất cả" }),
    [DIFFERENCE_CODE.ABNORMAL]: formatMessage({ defaultMessage: "Có" }),
    [DIFFERENCE_CODE.BALANCE]: formatMessage({ defaultMessage: "Không" }),
  }

  const status = {
    [STATUS_CODE.WAITING]: formatMessage({ defaultMessage: "Đang xử lý" }),
    [STATUS_CODE.DONE]: formatMessage({ defaultMessage: "Thành công" }),
    [STATUS_CODE.FAILED]: formatMessage({ defaultMessage: "Thất bại" }),
  }

  const dowloadFile = useCallback(() => {
    saveAs(
      item?.path_download, 
      `Xuatfilephieuxuat_${dayjs(item?.created_at).format("DDMMYYYY")}`
    );
    }, [item])

  return (
    <tr>
      <td>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {viewStores}
        </div>
      </td>
      <td className='text-center'>{PROTOCOL_OUT?.find(protocol => item?.filter?.protocol == protocol?.value)?.label || '--'}</td>
      <td className='text-center'>{formatNumberToCurrency(item?.filter?.total)}</td>
      <td className='text-center'>{dayjs(item?.created_at).format("DD/MM/YYYY HH:mm")}</td>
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
              <span role="button" className='text-primary' onClick={async () => { await cfRetryExportBill() }}>Thử lại</span> : ''
        }
      </td>
    </tr>
  )
}

export default RowTable