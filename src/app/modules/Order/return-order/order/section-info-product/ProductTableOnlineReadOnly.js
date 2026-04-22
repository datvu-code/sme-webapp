import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import { ItemProduct, ItemScProduct } from "./ItemProduct";
import { formatNumberToCurrency } from "../../../../../../utils";
import { key_quantity_return, key_price_return } from "../order-returned-script";

const sc_product_table_grid_style = {
  display: "grid",
  gridTemplateColumns: "32fr 32fr 18fr 18fr",
};

const ProductTableOnlineReadOnly = ({
  variantsOrder = [],
  variantsGift = [],
  quantityReturn,
}) => {
  const { formatMessage } = useIntl();

  const items = useMemo(() => {
    return [...variantsOrder, ...variantsGift];
  }, [variantsOrder, variantsGift]);

  const [dataFiltered] = useMemo(() => {
    return [
      items?.map((variant) => {
        if (variant?.variant?.is_gift) {
          return {
            ...variant,
            variant: {
              ...variant.variant,
              price: 0,
            },
          };
        }
        return variant;
      }),
    ];
  }, [items]);

  return (
    <>
      {/* Header */}
      <div
        className=""
        style={{
          ...sc_product_table_grid_style,
          border: "1px solid #ececec",
        }}
      >
        <strong className="p-3">
          {formatMessage({ defaultMessage: "Hàng hóa sàn" })}
        </strong>
        <strong className="p-3">
          {formatMessage({ defaultMessage: "Hàng hóa kho" })}
        </strong>
        <strong className="p-3 text-center">
          {formatMessage({ defaultMessage: "Đơn giá" })}
        </strong>
        <strong className="p-3 text-center">
          {formatMessage({ defaultMessage: "Số lượng hoàn" })}
        </strong>
      </div>

      {/* Body */}
      <div
        style={{
          border: "1px solid #ececec",
          borderTop: "none",
          maxHeight: 500,
          overflowY: "auto",
        }}
      >
        {!dataFiltered?.length && (
          <div className="text-center" style={{ lineHeight: "40px" }}>
            {formatMessage({ defaultMessage: "Không có sản phẩm" })}
          </div>
        )}
        {dataFiltered.map((record, index) => {
          const variant = record?.variant;
          const sme_variant = record?.is_sc
            ? record?._sme_variant_linked
            : variant;
          const _is_gift = !!sme_variant?.is_gift;
          const _id = variant?.id;
          const _order_item_id = record?.order_item_id;
          const price = !!_is_gift
            ? 0
            : variant?.price ||
              quantityReturn[key_price_return(false, _id, _order_item_id)];
          const quantity_return =
            quantityReturn[key_quantity_return(_is_gift, _id, _order_item_id)];

          return (
            <div
              style={{
                ...sc_product_table_grid_style,
              }}
              key={index}
            >
              {/* Hàng hóa sàn */}
              <div className="p-3" style={{ borderRight: "1px solid #ececec" }}>
                {!_is_gift && <ItemScProduct variant={variant} />}
              </div>

              {/* Hàng hóa kho */}
              <div className="p-3" style={{ borderRight: "1px solid #ececec" }}>
                <ItemProduct
                  variant={sme_variant}
                  is_gift={_is_gift}
                  isParent={true}
                />
              </div>

              {/* Giá bán */}
              <div
                className="p-3 text-center"
                style={{ lineHeight: "40px", borderRight: "1px solid #ececec" }}
              >
                <span>{formatNumberToCurrency(Number(price))}đ</span>
              </div>

              {/* Số lượng hoàn */}
              <div className="p-3 text-center" style={{ lineHeight: "40px" }}>
                {quantity_return}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default ProductTableOnlineReadOnly;
