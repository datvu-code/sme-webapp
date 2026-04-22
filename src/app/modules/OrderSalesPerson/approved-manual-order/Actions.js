import { HistoryRounded } from '@material-ui/icons'
import React from 'react'
import { Dropdown } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { check_permission_cancel_order_with_pack_status, TYPE_APPROVE_ORDER } from '../../Order/OrderUIHelpers';
import { useSelector } from 'react-redux';
import { useToasts } from 'react-toast-notifications';
import { useMutation } from '@apollo/client';
import mutate_scExportOrder from '../../../../graphql/mutate_scExportOrder';

const Actions = ({ onShowImportDialog, onShowExportDialog, onApprovedManualOrder, onSetDataSmeNote, onOpenConfirmDialog, dataSelectedOrder, whereCondition }) => {
  const location = useLocation();
  const { formatMessage } = useIntl()
  const history = useHistory();
  const user = useSelector((state) => state.auth.user);
  const params = queryString.parse(location.search.slice(1, 100000));
  const { addToast } = useToasts()

  const [mutate, { loading }] = useMutation(mutate_scExportOrder, {
    onCompleted: (data) => {
      if (data?.scExportOrder?.success == 1) {
        addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng thành công' }), { appearance: 'success' });
        history.push(`/order-sales-person/history-export-file-approved-order`)
      } else {
        addToast(data?.scExportOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công" }), { appearance: 'error' });
      }
    },
    onError: (e) => {
      addToast(error.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công." }), { appearance: 'error' });
    }
  })

  return (
    <div style={{ position: "sticky", top: 45, background: "#fff", zIndex: 90 }}>
      <div className={`col-12 d-flex align-items-center py-4 ${(params?.type == 'pending' && !params?.is_old_order) ? 'justify-content-between' : 'justify-content-end'}`}>
        {params?.type == 'pending' && !params?.is_old_order && (
          <div className="d-flex align-items-center">
            <div className="mr-4 text-primary" style={{ fontSize: 14 }}>{formatMessage({ defaultMessage: "Đã chọn: {pack} kiện hàng" }, { pack: dataSelectedOrder?.length })} </div>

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

        <div className="d-flex justify-content-end" style={{ gap: 10 }}>
          {!params?.is_old_order && (
            <AuthorizationWrapper keys={['order_sales_person_create_manual']}>
              <Dropdown drop='down'>
                <Dropdown.Toggle className={`btn-primary btn`} >
                  {formatMessage({ defaultMessage: "Tạo đơn" })}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item className="mb-1 d-flex" onClick={(e) => history.push({ pathname: '/order-sales-person/create-manual', state: { urlRedirect: '/order-sales-person/list-order' } })}>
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
              {/* <button className="btn btn-primary btn-elevate w-100"
              onClick={onShowExportDialog}
              style={{ flex: 1 }}
            >
              {formatMessage({ defaultMessage: "Xuất đơn hàng" })}
            </button> */}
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
                        type: TYPE_APPROVE_ORDER,
                      }
                    })
                  }} >
                    {formatMessage({ defaultMessage: "Xuất theo bộ lọc" })}
                  </Dropdown.Item>
                  <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                    if (!dataSelectedOrder?.length) {
                      addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                    }
                    else {
                      mutate({
                        variables: {
                          person_in_charge: user?.email,
                          type: TYPE_APPROVE_ORDER,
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
            <div>
              <button className="btn btn-secondary btn-elevate"
                onClick={() => history.push('/order-sales-person/history-export-file-approved-order')}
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