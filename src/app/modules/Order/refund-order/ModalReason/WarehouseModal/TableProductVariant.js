import React, { memo, useMemo } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";
import InformationLine from "./InformationLine";
import ProductVariantRow from "./ProductVariantRow";
import "../../utils/index.scss";
import { useIntl } from "react-intl";
import { SOURCE } from "../../../source";

const TableProductVariant = ({
  getProductVariant,
  setGetProductVariant,
  dataStore,
  orderItems,
  returnOrder,
  removeProductVariant,
}) => {
  const store = useMemo(() => {
    return dataStore?.find((st) => st?.id == returnOrder?.store_id);
  }, [dataStore, returnOrder])
  const { formatMessage } = useIntl()
  return (
    <>
      <div className="warning__title mb-2 d-flex align-items-center">
        <img className="mr-2" src={toAbsoluteUrl("/media/war.png")} alt=""></img>
        <span className="text-danger fs-14">
          {formatMessage({ defaultMessage: 'Chú ý: Khi đã xử lý nhập kho, thì không thể huỷ nhập kho cho đơn hàng hoàn.' })}
        </span>
      </div>
      <div className="warning__title mb-2 d-flex align-items-center text-info" style={{
        padding: "8px",
        background: "#3699ff3b",
        borderRadius: "4px"
      }}>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-info-circle-fill" viewBox="0 0 16 16">
          <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2" />
        </svg>
        <span className="ml-2 fs-14">
          {formatMessage({ defaultMessage: 'Số lượng nhập kho có thể lớn hơn số lượng hoàn trả, nhưng không được vượt quá số lượng đã mua.' })}
        </span>
      </div>
      <table style={{ maxHeight: orderItems?.length == 1 ? "max-content" : "420px", overflowY: "auto", border: "1px solid #d9d9d9", width: "100%", }} className={`${orderItems?.length > 1 && 'scrollbar'} w-100 table table-borderless table-vertical-center fixed`}>
        <thead style={{ background: 'white', position: "sticky", zIndex: 75, top: 0, fontWeight: "bold", fontSize: "13px", width: "100%", borderBottom: "1px solid gray" }}>
          <tr className="font-size-lg">
            <th className="fs-14" width="25%">{formatMessage({ defaultMessage: 'Hàng hóa sàn' })}</th>
            <th className="fs-14" width="25%">{formatMessage({ defaultMessage: 'Hàng hóa kho' })}</th>
            <th className="fs-14 text-center" width="10%">{formatMessage({ defaultMessage: 'ĐVT' })}</th>
            <th className="fs-14 text-center" width="10%">{formatMessage({ defaultMessage: 'Trạng thái' })}</th>
            <th className="fs-14 text-center" width="15%">
              {formatMessage({ defaultMessage: 'Số lượng nhập kho' })}{" "}
              <span className="ml-1">
                <OverlayTrigger overlay={<Tooltip>{formatMessage({ defaultMessage: 'Số lượng hàng hoá kho đã liên kết đơn với hàng hoá sàn của đơn hoàn đó' })}</Tooltip>}>
                  <i className="fas fa-info-circle fs-14"></i>
                </OverlayTrigger>
              </span>
            </th>
            <th className="fs-14 text-center" width="15%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
          </tr>
        </thead>
        <tbody>
          <>
            <InformationLine store={store} returnOrder={returnOrder} />
            {orderItems?.map((item, index) => (
              <>
                <ProductVariantRow
                  getProductVariant={getProductVariant}
                  setGetProductVariant={setGetProductVariant}
                  keyVariant={index}
                  order={item}
                  key={index}
                  removeProductVariant={removeProductVariant}
                  isManual={returnOrder?.source == SOURCE.MANUAL}
                  saleType={store?.sale_type}
                />
              </>
            ))}
          </>
        </tbody>
      </table>
    </>
  );
};

export default memo(TableProductVariant);