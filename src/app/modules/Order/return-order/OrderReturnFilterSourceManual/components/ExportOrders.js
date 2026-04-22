import { HistoryRounded } from '@material-ui/icons';
import React, { useEffect, useState } from 'react'
// import ExportDialog from '../../ExportDialog';
import { useHistory } from "react-router";
import ModalTrackingLoadOrder from '../../../../../../components/ModalTrackingLoadOrder';
import { Dropdown, Spinner } from 'react-bootstrap';
import query_scGetTrackingLoadOrder from '../../../../../../graphql/query_scGetTrackingLoadOrder';
import { useMutation, useQuery } from '@apollo/client';
import { useIntl } from 'react-intl';
import AuthorizationWrapper from '../../../../../../components/AuthorizationWrapper';
import mutate_scExportOrder from '../../../../../../graphql/mutate_scExportOrder';
import { useToasts } from 'react-toast-notifications';
import { TYPE_RETURN } from '../../../OrderUIHelpers';
import { useSelector } from 'react-redux';
import mutate_scExportReturnOrder from '../../../../../../graphql/mutate_scExportReturnOrder';
import { Button, DropdownWrapper } from '@/ui/common';

const ExportOrders = ({ refetch, showExportDialog, setshowExportDialog, params, whereCondition, ids }) => {
  const [trackingLoaderOrderModal, setshowModalTrackingAndLoadOrder] = useState(false);
  const { formatMessage } = useIntl()
  const [idTrackingOrder, setIdTrackingOrder] = useState(null);
  const { data: dataTrackingOrder, loading: loadingTrackingOrder, refetch: refetchGetTrackingSme } = useQuery(query_scGetTrackingLoadOrder, {
    variables: {
      type: 2
    },
  });
  const user = useSelector((state) => state.auth.user);
  const { addToast } = useToasts()
  const [mutate, { loading }] = useMutation(mutate_scExportReturnOrder, {
    onCompleted: (data) => {
      if (data?.scExportReturnOrder?.success == 1) {
        addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng thành công' }), { appearance: 'success' });
        history.push("/orders/return-export-histories")
      } else {
        addToast(data?.scExportReturnOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công" }), { appearance: 'error' });
      }
    },
    onError: (e) => {
      addToast(e.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công." }), { appearance: 'error' });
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
  const history = useHistory();
  return (
    <div className="tw-flex tw-justify-end tw-gap-2">
      <div className='d-flex justify-content-center align-items-center'>
      </div>
      <AuthorizationWrapper keys={['order_return_list_export_order']}>
        <div className="tw-flex tw-justify-end">
          <DropdownWrapper
            variant="secondary"
            toggle={formatMessage({ defaultMessage: "Xuất đơn hàng" })}
            options={[
              {
                label: formatMessage({ defaultMessage: "Xuất theo bộ lọc" }),
                onClick: () => {
                  mutate({
                    variables: {
                      person_in_charge: user?.email,
                      params_payload: whereCondition,
                      type: TYPE_RETURN,
                    }
                  })
                },
              },
              {
                label: formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" }),
                onClick: () => {
                  if (!ids?.length)
                    addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                  else {
                    mutate({
                      variables: {
                        person_in_charge: user?.email,
                        type: TYPE_RETURN,
                        object_ids: ids?.map(_ => _?.id)
                      }
                    })
                  }
                },
              },
            ]}
          />
        </div>
        <Button variant="secondary" className="tw-flex tw-items-center tw-justify-center" onClick={() => history.push("/orders/return-export-histories")}>
          <HistoryRounded />
        </Button>
      </AuthorizationWrapper>
      {/* <ExportDialog
        params={params}
        show={showExportDialog}
        onHide={() => setshowExportDialog(false)}
        onChoosed={(_channel) => { }}
      /> */}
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
    </div>
  )
}

export default ExportOrders