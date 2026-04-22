import React, { useEffect, useMemo, useState } from "react";
import Detail, { renderReturnStatus } from "./Detail";
import { useParams, useHistory } from "react-router-dom";
import { useIntl } from "react-intl";
import { useSubheader } from "../../../../../_metronic/layout";
import { useQuery } from "@apollo/client";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import ProductReturnDetail from "./ProductReturnDetail";
import HistoryDetail from "./HistoryDetail";
import InfoHistoryReturn from "../../order-detail/components/InfoHistoryReturn";
import query_coFindReturnOrderDetailAndHistory from "../../../../../graphql/query_coFindReturnOrderDetailAndHistory";
import query_sc_store_sale_type from "../../../../../graphql/query_sc_store_sale_type";
import op_connector_channels from "../../../../../graphql/op_connector_channels";
import { Helmet } from "react-helmet-async";
import CheckoutUnitView from "./CheckoutUnitView";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { RETURN_STATUS } from "../order/order-returned-helper";

const DetailReturnOrder = () => {
  const { formatMessage } = useIntl();
  const { setBreadcrumbs } = useSubheader();
  const params = useParams();
  const historyRouter = useHistory();
  const titleCrumb = formatMessage({ defaultMessage: "Chi tiết đơn hoàn" });
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    setBreadcrumbs([{ title: titleCrumb }]);
  }, [setBreadcrumbs, titleCrumb]);

  const onCopyToClipBoard = async (text) => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 1500);
  };

  const { data, loading, refetch } = useQuery(
    query_coFindReturnOrderDetailAndHistory,
    {
      variables: { id: Number(params?.id) },
      fetchPolicy: "cache-and-network",
    }
  );

  const { data: dataConnectorChannels } = useQuery(op_connector_channels, {
    fetchPolicy: "cache-and-network",
  });

  const { detail, history } = useMemo(() => {
    const detailData = data?.coFindReturnOrderDetail || null;

    const histories = detailData?.returnOrderStatusHistories || [];

    return {
      detail: detailData,
      history: histories,
    };
  }, [data]);

  const { data: dataStore } = useQuery(query_sc_store_sale_type, {
    variables: { id: detail?.store_id },
    fetchPolicy: "cache-and-network",
    skip: !detail?.store_id,
  });

  let _store = useMemo(() => {
    if (!dataStore || !detail) return null;
    return dataStore?.sc_store;
  }, [dataStore, detail]);

  let _channel = useMemo(() => {
    if (!dataConnectorChannels || !detail) return null;
    let { op_connector_channels } = dataConnectorChannels;
    let _channel = op_connector_channels.find(
      (_st) => _st.code === detail?.connector_channel_code
    );

    return _channel;
  }, [dataConnectorChannels, detail]);

  const showActionEdit = detail?.status === RETURN_STATUS.REQUESTED || 
    detail?.status === RETURN_STATUS.JUDGING || 
    detail?.status === RETURN_STATUS.ACCEPTED || 
    detail?.status === RETURN_STATUS.PROCESSING;

  const handleEditReturnOrder = () => {
    historyRouter.push(`/orders/edit-return-order/${detail?.id}`);
  };

  return (
    <div>
      <Helmet
        titleTemplate={titleCrumb + "- UpS"}
        defaultTitle={titleCrumb + "- UpS"}
      >
        <meta name="description" content={titleCrumb + "- UpS"} />
      </Helmet>

      {!loading && (
        <div className="d-flex align-items-center mb-4">
          <div className="d-flex align-items-center mr-12">
            {!!_channel?.logo_asset_url && (
              <img
                src={_channel?.logo_asset_url}
                className="mr-1"
                style={{ width: 15, height: 15, objectFit: "contain" }}
                alt=""
              />
            )}
            <span>{_store?.name}</span>
          </div>
          <div className="d-flex align-items-center">
            <span>{formatMessage({ defaultMessage: "Mã đơn hoàn" })}:</span>
            <OverlayTrigger
              overlay={
                <Tooltip>
                  <span>{isCopied ? `Copied!` : `Copy to clipboard`}</span>
                </Tooltip>
              }
            >
              <span
                style={{ cursor: "pointer" }}
                onClick={() => onCopyToClipBoard(detail?.ref_return_id)}
              >
                <strong>&nbsp;{detail?.ref_return_id || "--"}</strong>
                <span className="ml-2 mr-4">
                  <i
                    style={{ fontSize: 12 }}
                    className="far fa-copy text-info"
                  ></i>
                </span>
              </span>
            </OverlayTrigger>
            {detail?.status && (
              <span className="ml-4">{renderReturnStatus(detail?.status)}</span>
            )}
          </div>
        </div>
      )}

      <LoadingDialog loading={!!loading} />
      <Detail detail={detail} refetch={refetch} />
      <div className="row mt-8">
        <div className="col-9">
          <ProductReturnDetail detail={detail} />
          <div className="row">
            <div className="col-7 ml-auto">
              <CheckoutUnitView detail={detail} />
            </div>
          </div>
        </div>
        <div className="col-3">
          <HistoryDetail detail={detail} />
          <InfoHistoryReturn histories={history} detail={detail} />
        </div>
      </div>

      {/* Nút Sửa đơn hoàn */}
      <AuthorizationWrapper keys={['order_return_edit']}>
        {showActionEdit && (
          <div className="d-flex justify-content-end mt-8">
            <button
              className="btn btn-primary"
              onClick={handleEditReturnOrder}
              style={{ minWidth: 150 }}
            >
              {formatMessage({ defaultMessage: 'Sửa đơn hoàn' })}
            </button>
          </div>
        )}
      </AuthorizationWrapper>
    </div>
  );
};

export default DetailReturnOrder;
