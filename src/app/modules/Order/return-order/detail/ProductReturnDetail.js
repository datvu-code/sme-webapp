import React, { useEffect, useState } from "react";
import { Card } from "../../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import { useQuery } from "@apollo/client";
import query_sc_store_sale_type from "../../../../../graphql/query_sc_store_sale_type";
import { STORE_OFFLINE, STORE_ONLINE } from "../../order-v2/scripts";
import { get_init_section_info_product } from "../order/order-returned-init";
import ProductTableOnlineReadOnly from "../order/section-info-product/ProductTableOnlineReadOnly";
import ProductTableOfflineReadOnly from "../order/section-info-product/ProductTableOfflineReadOnly";
import { OverlayTrigger, Tooltip } from "react-bootstrap";

const ProductReturnDetail = ({ detail }) => {
  const { formatMessage } = useIntl();

  const trackingNumber = detail?.tracking_number;
  const storeId = detail?.store_id;
  const { data: storeDetail } = useQuery(query_sc_store_sale_type, {
    variables: { id: storeId },
    skip: !storeId,
    fetchPolicy: "cache-and-network  ",
  });

  const saleType = storeDetail?.sc_store?.sale_type;

  const [variantsOrder, setVariantsOrder] = useState([]);
  const [variantsGift, setVariantsGift] = useState([]);
  const [quantityReturn, setQuantityReturn] = useState({});

  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!!detail) {
      get_init_section_info_product(detail).then(
        ({ _itemValues, _variantsGift, _variantsOrder }) => {
          setQuantityReturn(_itemValues);
          setVariantsGift(_variantsGift);
          setVariantsOrder(_variantsOrder);
        }
      );
    }
  }, [detail]);

  const onCopyToClipBoard = async (text) => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 1500);
  };

  return (
    <div>
      <Card>
        <div className="d-flex justify-content-end p-4">
          <span>
            {formatMessage({ defaultMessage: "Mã vận đơn hoàn" })}:{" "}
            <OverlayTrigger
              overlay={
                <Tooltip>
                  <span>{isCopied ? `Copied!` : `Copy to clipboard`}</span>
                </Tooltip>
              }
            >
              <span
                style={{ cursor: "pointer" }}
                onClick={() => onCopyToClipBoard(trackingNumber)}
              >
                <strong>&nbsp;{trackingNumber || "--"}</strong>
                <span className="ml-2 mr-4">
                  <i
                    style={{ fontSize: 12 }}
                    className="far fa-copy text-info"
                  ></i>
                </span>
              </span>
            </OverlayTrigger>
          </span>
        </div>

        <div className="pb-4 px-4">
          {saleType === STORE_OFFLINE && (
            <ProductTableOfflineReadOnly
              quantityReturn={quantityReturn}
              variantsOrder={variantsOrder}
              variantsGift={variantsGift}
            />
          )}

          {saleType === STORE_ONLINE && (
            <ProductTableOnlineReadOnly
              quantityReturn={quantityReturn}
              variantsOrder={variantsOrder}
              variantsGift={variantsGift}
            />
          )}
        </div>
      </Card>
    </div>
  );
};

export default ProductReturnDetail;
