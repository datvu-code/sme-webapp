import React from "react";
import { useIntl } from "react-intl";
import { useHistory } from "react-router-dom";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import { useProductsUIContext } from "../ProductsUIContext";
import { Button, Tab } from "@/ui/common";
import DropdownWrapper from "@/ui/common/Dropdown";

export function ProductActionsAndTabs({
  tabs,
  bulkActionOptions,
  currentChannel,
  onCloneStoreProduct,
  onShowSelected,
}) {
  const { formatMessage } = useIntl();
  const history = useHistory();
  const { ids } = useProductsUIContext();

  return (
    <div className="d-flex flex-column">
      <div className="d-flex align-items-center mb-3">
          <div style={{ position: "relative" }}>
            <DropdownWrapper
              variant="secondary"
              toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
              toggleProps={{
                disabled: !ids.length,
              }}
              options={bulkActionOptions}
            />
          </div>

          <span
            className=" ml-3"
            style={{ cursor: "pointer", fontWeight: 400 }}
            onClick={() => {
              if (onShowSelected) onShowSelected();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" && onShowSelected) onShowSelected();
            }}
          >
            <span className="tw-text-body tw-font-normal">{formatMessage({ defaultMessage: "Đã chọn:" })} </span>
            <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
              {ids?.length ?? 0} {formatMessage({ defaultMessage: "sản phẩm" })}
            </span>
          </span>

          {currentChannel != "tiki" && (
            <div style={{ marginLeft: "auto" }} className="text-right tw-flex tw-items-center">
              {currentChannel != "upbase" && (
                <AuthorizationWrapper keys={["product_store_clone"]}>
                  <Button
                    type="submit"
                    className="mr-4"
                    variant="secondary"
                    onClick={async (e) => {
                      e.preventDefault();
                      if (onCloneStoreProduct) onCloneStoreProduct();
                    }}
                  >
                    {formatMessage({ defaultMessage: "Sao chép sản phẩm" })}
                  </Button>
                </AuthorizationWrapper>
              )}
              {currentChannel != "upbase" && (
                <AuthorizationWrapper keys={["product_store_create"]}>
                  <Button
                    variant="primary"
                    type="submit"
                    onClick={async (e) => {
                      if (currentChannel == "upbase") return;
                      e.preventDefault();
                      history.push("/product-stores/new");
                    }}
                  >
                    {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                  </Button>
                </AuthorizationWrapper>
              )}
            </div>
          )}
      </div>

      <div className="d-flex w-100 tw-mb-7">
        <div style={{ flex: 1 }}>
          <Tab tabs={tabs} />
        </div>
      </div>
    </div>
  );
}
