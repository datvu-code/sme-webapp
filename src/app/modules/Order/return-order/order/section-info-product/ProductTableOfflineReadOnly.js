import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import { ItemProduct } from "./ItemProduct";
import { formatNumberToCurrency } from "../../../../../../utils";
import { key_quantity_return, key_price_return } from "../order-returned-script";
const sme_product_table_grid_style = {
  display: "grid",
  gridTemplateColumns: "35fr 12fr 15fr", // chỉ 3 cột
};
const ProductTableOfflineReadOnly = ({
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
        style={{ ...sme_product_table_grid_style, border: "1px solid #ececec" }}
      >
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
          maxHeight: 500,
          overflowY: "auto",
          borderTop: "none",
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
            : variant; // quà là hàng hoá kho, đang merge cùng hàng hoá sàn (có chứa _sme_variant_linked là hàng hoá kho tương ứng) nên cần làm như này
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
              key={index}
              style={{
                ...sme_product_table_grid_style,
                borderTop: "none",
                borderBottom:
                  index < dataFiltered.length - 1
                    ? "1px solid #ececec"
                    : "none",
              }}
            >
              {/* Hàng hóa kho */}
              <div className="p-3" style={{ borderRight: "1px solid #ececec" }}>
                <ItemProduct
                  variant={variant}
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

export default ProductTableOfflineReadOnly;
