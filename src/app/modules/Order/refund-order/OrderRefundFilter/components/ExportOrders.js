import { HistoryRounded } from '@material-ui/icons';
import React, { useEffect, useState } from 'react'
import ExportDialog2 from '../../ExportDialog2';
import { useHistory } from "react-router";
import ModalTrackingLoadOrder from '../../../../../../components/ModalTrackingLoadOrder';
import { useMutation, useQuery } from '@apollo/client';
import { useIntl } from 'react-intl';
import AuthorizationWrapper from '../../../../../../components/AuthorizationWrapper';
import { useToasts } from 'react-toast-notifications';
import { useSelector } from 'react-redux';
import { TYPE_RETURN } from '../../../OrderUIHelpers';
import mutate_scExportReturnOrder from '../../../../../../graphql/mutate_scExportReturnOrder';
import query_scGetTrackingLoadOrder from '../../../../../../graphql/query_scGetTrackingLoadOrder';
import Button from '@/ui/common/Button';
import { DropdownWrapper } from '@/ui/common/Dropdown';
const ExportOrders = ({ refetch, params, whereCondition, ids }) => {
  const [trackingLoaderOrderModal, setshowModalTrackingAndLoadOrder] = useState(false);
  const { formatMessage } = useIntl()
  const [idTrackingOrder, setIdTrackingOrder] = useState(null);
  const [showExportDialog, setShowExportDialog] = useState(null)
  const { data: dataTrackingOrder, refetch: refetchGetTrackingSme } = useQuery(query_scGetTrackingLoadOrder, {
    variables: {
      type: 2
    },
  });
  const { addToast } = useToasts();
  const history = useHistory();
  const user = useSelector((state) => state.auth.user);

  const [mutate, { loading }] = useMutation(mutate_scExportReturnOrder, {
    onCompleted: (data) => {
      if (data?.scExportReturnOrder?.success == 1) {
        addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng thành công' }), { appearance: 'success' });
        history.push("/orders/return-export-histories")
      } else {
        addToast(data?.scExportReturnOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công" }), { appearance: 'error' });
      }
    },
    onError: (error) => {
      addToast(error.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công." }), { appearance: 'error' });
    }
  })

  useEffect(() => {
    // Hàm để gọi lại API
    if (dataTrackingOrder?.scGetTrackingLoadOrder?.trackingLoadOrder?.length > 0) {
      const callAPI = async () => {
        await refetchGetTrackingSme(); // Gọi lại API bằng cách sử dụng refetch
      };

      if (!idTrackingOrder) {
        setIdTrackingOrder(dataTrackingOrder?.scGetTrackingLoadOrder?.trackingLoadOrder?.[0]?.id)
      }
      // Sử dụng setInterval để gọi lại hàm callAPI cách nhau 2 giây
      const interval = setInterval(callAPI, 1000);

      // Trả về một hàm từ useEffect để dọn dẹp khi component unmount
      return () => clearInterval(interval);
    }

  }, [dataTrackingOrder, refetchGetTrackingSme]);

  return (
    <>
      <div className="d-flex justify-content-end align-items-center" style={{ gap: 8 }}>
        
        <AuthorizationWrapper keys={['refund_order_export_file']}>
          <DropdownWrapper
            variant="secondary"
            toggle={formatMessage({ defaultMessage: "Xuất đơn hàng" })}
            toggleProps={{ className: "btn-elevate" }}
            options={[
              {
                label: formatMessage({ defaultMessage: "Xuất theo bộ lọc" }),
                onClick: () => {
                  setShowExportDialog({
                    person_in_charge: user?.email,
                    params_payload: whereCondition,
                    type: TYPE_RETURN,
                  });
                },
                className: "mb-1 d-flex",
              },
              {
                label: formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" }),
                onClick: () => {
                  if (!ids?.length) {
                    addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                  } else {
                    mutate({
                      variables: {
                        person_in_charge: user?.email,
                        type: TYPE_RETURN,
                        object_ids: ids?.map(_ => _?.id),
                      },
                      is_multiple_sheets: null,
                    });
                  }
                },
                className: "mb-1 d-flex",
              },
            ]}
          />
          <Button
            variant="secondary"
            className="btn-elevate px-3"
            onClick={(e) => {
              e.preventDefault();
              history.push("/orders/return-export-histories");
            }}
          >
            <HistoryRounded className="w-4 h-4" />
          </Button>
        </AuthorizationWrapper>
        <AuthorizationWrapper keys={['refund_order_import_warehouse']}>
          {!params?.is_old_order && (
            <Button
              variant="primary"
              className="btn-elevate"
              onClick={(e) => {
                e.preventDefault();
                history.push('/orders/process-return-order');
              }}
            >
              {formatMessage({ defaultMessage: 'Xử lý hàng loạt' })}
            </Button>
          )}
        </AuthorizationWrapper>
      </div>
      <ExportDialog2
        show={showExportDialog}
        onHide={() => setShowExportDialog(null)}
        mutate={mutate}
        loading={loading}
      />
      <ModalTrackingLoadOrder
        show={trackingLoaderOrderModal}
        params={params}
        idTrackingOrder={idTrackingOrder}
        onHide={() => (setshowModalTrackingAndLoadOrder(false), setIdTrackingOrder(null), refetch())}
        refetchGetTrackingSme={() => refetchGetTrackingSme()}
        type={2}
        onChoosed={_channel => {
        }}
      />
    </>
  )
}

export default ExportOrders