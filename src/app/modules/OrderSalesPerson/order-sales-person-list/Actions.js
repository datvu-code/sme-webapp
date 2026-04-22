import { HistoryRounded } from '@material-ui/icons'
import React from 'react'
import { Dropdown } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { useSelector } from 'react-redux';
import { useToasts } from 'react-toast-notifications';
import { useMutation } from '@apollo/client';
import mutate_scExportOrder from '../../../../graphql/mutate_scExportOrder';
import { check_permission_cancel_order_with_pack_status, TYPE_MY_ORDER, TYPE_ORDER_PAYMENT_EXPORT } from '../../Order/OrderUIHelpers';
import mutate_scExportTransOrder from '../../../../graphql/mutate_scExportTransOrder';
import LoadingDialog from '../../FrameImage/LoadingDialog';

const Actions = ({ onShowImportDialog, onShowExportDialog, onSetDataSmeNote, onOpenConfirmDialog, dataSelectedOrder, whereCondition, onConfirmOrder, onApprovedManualOrder }) => {
  const location = useLocation();
  const { formatMessage } = useIntl()
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const user = useSelector((state) => state.auth.user);
  const { addToast } = useToasts()

  const [mutate, { loading }] = useMutation(mutate_scExportOrder, {
    onCompleted: (data) => {
      if (data?.scExportOrder?.success == 1) {
        addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng thành công' }), { appearance: 'success' });
        history.push(`/order-sales-person/history-export-file-sales-person-order`)
      } else {
        addToast(data?.scExportOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công" }), { appearance: 'error' });
      }
    },
    onError: (e) => {
      addToast(e.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công." }), { appearance: 'error' });
    }
  })

  const [mutateExportTransOrder, { loading: loadingExportTransOrder }] = useMutation(mutate_scExportTransOrder, {
    onCompleted: (data) => {
      if (data?.scExportTransOrder?.success == 1) {
        addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất giao dịch thanh toán thành công' }), { appearance: 'success' });
        history.push(`/order-sales-person/history-export-file-sales-person-order`)
      } else {
        addToast(data?.scExportTransOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất giao dịch thanh toán không thành công" }), { appearance: 'error' });
      }
    },
    onError: (e) => {
      addToast(e.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất giao dịch thanh toán không thành công." }), { appearance: 'error' });
    }
  })

  console.log(`THIEN CHECK: `, params);

  return (
    <div style={{ position: "sticky", top: 45, background: "#fff", zIndex: 55 }}>
      <LoadingDialog show={loading || loadingExportTransOrder} />
      <div className={`col-12 d-flex align-items-center py-4 ${((params?.type == 'pending' || params?.type == 'packed' || params?.type == 'draft') && !params?.is_old_order) ? 'justify-content-between' : 'justify-content-end'}`}>
        {params?.type == 'pending' && !params?.is_old_order && (
          <div className="d-flex align-items-center">
            <div className="mr-4 text-primary" style={{ fontSize: 14 }}>{formatMessage({ defaultMessage: "Đã chọn:" })} {dataSelectedOrder?.length}</div>

            <Dropdown drop='down'>
              <Dropdown.Toggle disabled={!dataSelectedOrder?.length} className={`${dataSelectedOrder?.length ? 'btn-primary' : 'btn-darkk'} btn`} >
                {formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <AuthorizationWrapper keys={['order_list_approve_order']}>
                  <Dropdown.Item className="mb-1 d-flex" onClick={onApprovedManualOrder} >
                    {formatMessage({ defaultMessage: "Duyệt" })}
                  </Dropdown.Item>
                </AuthorizationWrapper>
                {check_permission_cancel_order_with_pack_status(user, params?.type) &&
                  <Dropdown.Item className="mb-1 d-flex" onClick={(e) => {
                    e.preventDefault()
                    onOpenConfirmDialog()
                  }} >
                    {formatMessage({ defaultMessage: "Huỷ đơn" })}
                  </Dropdown.Item>
                }
                <AuthorizationWrapper keys={['order_sales_person_order_add_note']}>
                  <Dropdown.Item className="mb-1 d-flex" onClick={onSetDataSmeNote} >
                    {formatMessage({ defaultMessage: "Thêm ghi chú" })}
                  </Dropdown.Item>
                </AuthorizationWrapper>

              </Dropdown.Menu>
            </Dropdown>

          </div>
        )}
        {params?.type == 'draft' && !params?.is_old_order && (
          <div className="d-flex align-items-center">
            <div className="mr-4 text-primary" style={{ fontSize: 14 }}>{formatMessage({ defaultMessage: "Đã chọn:" })} {dataSelectedOrder?.length}</div>

            <Dropdown drop='down'>
              <Dropdown.Toggle disabled={!dataSelectedOrder?.length} className={`${dataSelectedOrder?.length ? 'btn-primary' : 'btn-darkk'} btn`} >
                {formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <AuthorizationWrapper keys={['confirm_order']}>
                  <Dropdown.Item className="mb-1 d-flex"
                    onClick={async () => {
                      await onConfirmOrder(dataSelectedOrder?.map(pack => pack?.id));
                    }}
                  >
                    {formatMessage({ defaultMessage: "Chốt đơn" })}
                  </Dropdown.Item>
                </AuthorizationWrapper>
              </Dropdown.Menu>
            </Dropdown>

          </div>
        )}
        {params?.type == 'packed' && !params?.is_old_order && (
          <div className="d-flex align-items-center">
            <div className="mr-4 text-primary" style={{ fontSize: 14 }}>{formatMessage({ defaultMessage: "Đã chọn:" })} {dataSelectedOrder?.length}</div>
            {check_permission_cancel_order_with_pack_status(user, params?.type) &&
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  onOpenConfirmDialog()
                }}
                className="btn btn-elevate btn-primary mr-3 px-8"
                disabled={dataSelectedOrder?.length == 0}
                style={{ color: "white", width: 150, background: dataSelectedOrder?.length == 0 ? "#6c757d" : "", border: dataSelectedOrder?.length == 0 ? "#6c757d" : "" }}
              >
                {formatMessage({ defaultMessage: "Huỷ đơn" })}
              </button>
            }
          </div>
        )}
        <div className="d-flex justify-content-end" style={{ gap: 10 }}>
          {!params?.is_old_order && (
            <AuthorizationWrapper keys={['order_sales_person_create_manual']}>
              <Dropdown drop='down'>
                <Dropdown.Toggle className={`btn-primary btn`} >
                  {formatMessage({ defaultMessage: "Tạo đơn" })}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item className="mb-1 d-flex" onClick={(e) => history.push({
                    // pathname: '/orders/new-create-order',
                    pathname: '/order-sales-person/create-manual',
                    state: { urlRedirect: '/order-sales-person/list-order' }
                  })}>
                    {formatMessage({ defaultMessage: "Tạo đơn" })}
                  </Dropdown.Item>
                  <Dropdown.Item className="mb-1 d-flex" onClick={(e) => {
                    e.preventDefault()
                    onShowImportDialog()
                  }} >
                    {formatMessage({ defaultMessage: "Tải file đơn hàng" })}
                  </Dropdown.Item>

                </Dropdown.Menu>
              </Dropdown>
            </AuthorizationWrapper>

          )}
          <AuthorizationWrapper keys={['order_sales_person_export_file']}>
            <div className="pr-0">

              <Dropdown drop='down'>
                <Dropdown.Toggle className={`btn-primary btn`} >
                  {formatMessage({ defaultMessage: "Xuất đơn hàng" })}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                    mutate({
                      variables: {
                        person_in_charge: user?.email,
                        params_payload: whereCondition,
                        type: TYPE_MY_ORDER,
                      }
                    })
                  }} >
                    {formatMessage({ defaultMessage: "Xuất theo bộ lọc" })}
                  </Dropdown.Item>
                  <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                    if (!dataSelectedOrder?.length)
                      addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                    else {
                      mutate({
                        variables: {
                          person_in_charge: user?.email,
                          type: TYPE_MY_ORDER,
                          object_ids: dataSelectedOrder?.map(_ => _?.packId)
                        }
                      })
                    }
                  }} >
                    {formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" })}
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
            <div className="pr-0">  {/* Chưa phân quyền */}
              <Dropdown drop='down'>
                <Dropdown.Toggle className={`btn-primary btn`} >
                  {formatMessage({ defaultMessage: "Xuất giao dịch thanh toán" })}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                    mutateExportTransOrder({
                      variables: {
                        person_in_charge: user?.email,
                        params_payload: whereCondition,
                        type: TYPE_ORDER_PAYMENT_EXPORT,
                      }
                    })
                  }} >
                    {formatMessage({ defaultMessage: "Xuất theo bộ lọc" })}
                  </Dropdown.Item>
                  <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                    if (!dataSelectedOrder?.length)
                      addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                    else {
                      mutateExportTransOrder({
                        variables: {
                          person_in_charge: user?.email,
                          type: TYPE_ORDER_PAYMENT_EXPORT,
                          object_ids: dataSelectedOrder?.map(_ => _?.packId),
                          is_multiple_sheets: null
                        }
                      })
                    }
                  }} >
                    {formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" })}
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
            <div>
              <button className="btn btn-secondary btn-elevate"
                onClick={(e) => history.push('/order-sales-person/history-export-file-sales-person-order')}
              >
                <HistoryRounded />
              </button>
            </div>
          </AuthorizationWrapper>
        </div>


      </div>

    </div>
  )
}

export default Actions