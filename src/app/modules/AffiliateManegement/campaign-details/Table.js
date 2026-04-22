import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import { useIntl } from "react-intl";
import Pagination from "../../../../components/Pagination";
import { Checkbox } from "../../../../_metronic/_partials/controls";
import { useToasts } from "react-toast-notifications";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { Modal } from "react-bootstrap";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { formatNumberToCurrency } from "../../../../utils";
import { useMutation } from "@apollo/client";
import mutate_affGenerateWebLink from "../../../../graphql/mutate_affGenerateWebLink";

const Table = ({
  // limit,
  // page,
  idCampaign,
  statusCampaign,
  loadingCampaignDetail,
  errorCampaignDetail,
  dataListProduct,
}) => {
  const history = useHistory();
  const params = queryString.parse(useLocation().search.slice(1, 100000));
  const { formatMessage } = useIntl();
  const [ids, setIds] = useState([]);
  const { addToast } = useToasts();
  const [isCopiedLinkAffiliate, setIsCopiedLinkAffiliate] = useState(false);
  const [isCopiedSKU, setIsCopiedSKU] = useState(false);
  const [openModalExportExcel, setOpenModalExportExcel] = useState(false);
  const [exportOption, setExportOption] = useState("selected");
  // Check if campaign is active
  const isActiveCampaign = statusCampaign === "active";
  const isPendingCampaign = statusCampaign === "pending";
  const error = false;
  const [
    getAffiliateWebLink,
    { loading: loadingAffiliateWebLink },
  ] = useMutation(mutate_affGenerateWebLink, {
    fetchPolicy: "no-cache",
    onCompleted: (data) => {
      console.log("data", data);
      const response = data?.affGenerateWebLink;
      const success = response?.success;
      const url = response?.data?.url;

      if (success && url) {
        navigator.clipboard
          .writeText(url)
          .then(() => {
            setIsCopiedLinkAffiliate(true);
            addToast("Link đã được copy vào clipboard", {
              appearance: "success",
            });
            setTimeout(() => setIsCopiedLinkAffiliate(false), 1500);
          })
          .catch(() => {
            addToast("Copy link thất bại", { appearance: "error" });
          });
      } else {
        addToast("Copy link thất bại", { appearance: "error" });
      }
    },
    onError: (error) => {
      addToast(error.message, { appearance: "error" });
    },
  });

  const handleGetLink = (productId) => {
    getAffiliateWebLink({
      variables: {
        campaignId: idCampaign,
        productId: productId,
      },
    });
  };

  const page = useMemo(() => {
    const _page = Number(params.page);
    return !Number.isNaN(_page) ? Math.max(1, _page) : 1;
  }, [params.page]);

  // Tính limit
  const limit = useMemo(() => {
    const _limit = Number(params.limit);
    return !Number.isNaN(_limit) ? Math.max(1, _limit) : 25;
  }, [params.limit]);
  // Function CopyToClipboard
  const onCopyToClipBoard = async (text) => {
    await navigator.clipboard.writeText(text);
    setIsCopiedSKU(true);
    setTimeout(() => {
      setIsCopiedSKU(false);
    }, 1500);
  };
  // Handle export file for selected dataListProduct

  const handleExportFile = () => {
    if (!isActiveCampaign) return; // Don't proceed if campaign is not active

    setOpenModalExportExcel(false);

    switch (exportOption) {
      case "current":
        addToast(
          `Đang xuất file cho trang hiện tại (${dataListProduct?.length} sản phẩm)`,
          {
            appearance: "success",
          }
        );
        break;
      case "all":
        addToast(
          `Đang xuất file cho tất cả sản phẩm (${totalRecord} sản phẩm)`,
          {
            appearance: "success",
          }
        );
        break;
      case "selected":
        if (ids.length > 0) {
          addToast(`Đang xuất file cho ${ids.length} sản phẩm đã chọn`, {
            appearance: "success",
          });
        } else {
          addToast("Vui lòng chọn ít nhất một sản phẩm", {
            appearance: "error",
          });
        }
        break;
      default:
        break;
    }
  };

  // Handle select all dataListProduct
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      // If checked, add all dataListProduct to ids
      setIds(dataListProduct?.map((product) => ({ id: product.id })));
    } else {
      // If unchecked, clear ids
      setIds([]);
    }
  };

  // Handle select individual product
  const handleSelectProduct = (product, e) => {
    if (e.target.checked) {
      // Add to ids if not already present
      if (!ids.some((item) => item.id === product.id)) {
        setIds((prev) => [...prev, { id: product.id }]);
      }
    } else {
      // Remove from ids
      setIds((prev) => prev.filter((item) => item.id !== product.id));
    }
  };

  // Calculate if all dataListProduct are selected
  const allSelected =
    dataListProduct?.length > 0 && ids.length === dataListProduct?.length;

  // Pagination data
  let totalRecord = dataListProduct?.length; // Example total count
  let totalPage = Math.ceil(totalRecord / limit);
  // Calculate the items to display based on current page and limit
  const displayedProducts = useMemo(() => {
    if (!dataListProduct || !Array.isArray(dataListProduct)) return [];

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    return dataListProduct.slice(startIndex, endIndex);
  }, [dataListProduct, page, limit]);
  return (
    <div
      style={{
        boxShadow:
          "inset -1px 0px 0px #D9D9D9, inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9, inset 0px -1px 0px #D9D9D9",
        borderBottomLeftRadius: 6,
        borderBottomRightRadius: 6,
        borderTopRightRadius: 6,
        minHeight: 300,
      }}
    >
      <div
        className="d-flex justify-content-between align-items-center py-4"
        style={{
          zIndex: 1,
          position: "sticky",
          top: 45,
          background: "#fff",
        }}
      >
        <div className="d-flex align-items-center mb-2 mt-2 justify-content-between">
          <div className="mr-4 text-primary" style={{ fontSize: 14 }}>
            {formatMessage(
              { defaultMessage: "Đã chọn: {selected}/{total}" },
              { selected: ids?.length, total: dataListProduct?.length }
            )}
          </div>
        </div>
        <div className="d-flex">
          <button
            className="btn btn-primary mr-3"
            onClick={() => {
              if (isPendingCampaign) {
                history.push(`/affiliate/edit?campaignId=${idCampaign}`);
              }
            }}
            disabled={!isPendingCampaign}
            title={
              !isPendingCampaign
                ? "Chỉ khả dụng cho chiến dịch săp diễn ra"
                : ""
            }
          >
            {formatMessage({ defaultMessage: "Chỉnh sửa" })}
          </button>

          <button
            className="btn btn-primary"
            onClick={() => {
              if (isActiveCampaign) {
                setOpenModalExportExcel(true);
              }
            }}
            disabled={!isActiveCampaign}
            title={
              !isActiveCampaign
                ? "Chỉ khả dụng cho chiến dịch đang hoạt động"
                : ""
            }
          >
            {formatMessage({ defaultMessage: "Xuất File" })}
          </button>
        </div>
      </div>

      <table className="table table-borderless product-list table-vertical-center fixed">
        <thead
          style={{
            position: "sticky",
            top: 105,
            zIndex: 1,
            background: "#F3F6F9",
            fontWeight: "bold",
            fontSize: "14px",
            borderBottom: "1px solid gray",
            borderLeft: "1px solid #d9d9d9",
          }}
        >
          <tr className="font-size-lg">
            <th style={{ fontSize: "14px" }} width="30%">
              <div className="d-flex align-items-center">
                <Checkbox
                  inputProps={{
                    "aria-label": "select all",
                  }}
                  size="checkbox-md"
                  isSelected={allSelected}
                  onChange={handleSelectAll}
                />
                <div>{formatMessage({ defaultMessage: "Tên hàng hóa" })}</div>
              </div>
            </th>
            <th style={{ fontSize: "14px", textAlign: "center" }} width="25%">
              {formatMessage({ defaultMessage: "SKU" })}
            </th>
            <th style={{ fontSize: "14px", textAlign: "center" }} width="25%">
              {formatMessage({ defaultMessage: "Giá bán" })}
            </th>
            <th style={{ fontSize: "14px", textAlign: "center" }} width="10%">
              {formatMessage({ defaultMessage: "Hoa hồng" })}
            </th>
            <th style={{ fontSize: "14px", textAlign: "center" }} width="15%">
              {formatMessage({ defaultMessage: "Link Affiliate" })}
            </th>
          </tr>
        </thead>
        <tbody style={{ position: "relative" }}>
          {loadingCampaignDetail && (
            <div
              className="text-center w-100 mt-4"
              style={{ position: "absolute" }}
            >
              <span className="ml-3 spinner spinner-primary"></span>
            </div>
          )}
          {!!errorCampaignDetail && !loadingCampaignDetail && (
            <div
              className="w-100 text-center mt-8"
              style={{ position: "absolute" }}
            >
              <div className="d-flex flex-column justify-content-center align-items-center">
                <i
                  className="far fa-times-circle text-danger"
                  style={{ fontSize: 48, marginBottom: 8 }}
                ></i>
                <p className="mb-6">
                  {formatMessage({
                    defaultMessage: "Xảy ra lỗi trong quá trình tải dữ liệu",
                  })}
                </p>
                <button
                  className="btn btn-primary btn-elevate"
                  style={{ width: 100 }}
                  onClick={(e) => {
                    e.preventDefault();
                  }}
                >
                  {formatMessage({ defaultMessage: "Tải lại" })}
                </button>
              </div>
            </div>
          )}
          {!errorCampaignDetail &&
            !loadingCampaignDetail &&
            displayedProducts?.map((product) => {
              return (
                <tr
                  key={product.id}
                  style={{
                    position: "relative",
                    paddingBottom: "10px",
                    minHeight: "100px",
                  }}
                >
                  <td style={{ fontSize: "14px" }}>
                    <div className="d-flex align-items-center">
                      <Checkbox
                        inputProps={{
                          "aria-label": "checkbox",
                        }}
                        size="checkbox-md"
                        isSelected={ids.some((item) => item.id === product.id)}
                        onChange={(e) => handleSelectProduct(product, e)}
                      />
                      <div className="d-flex">
                        <div
                          style={{
                            backgroundColor: "#F7F7FA",
                            width: 68,
                            height: 68,
                            borderRadius: 8,
                            overflow: "hidden",
                            minWidth: 68,
                            cursor: "pointer",
                          }}
                          className="mr-6"
                        >
                          {!!product.productImage && (
                            <img
                              style={{ width: "60px", height: "60px" }}
                              src={product.productImage}
                              alt={product.name}
                            />
                          )}
                        </div>
                        <div className="text-truncate-report">
                          {product.productName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: "14px", textAlign: "start" }}>
                    <div className="d-flex align-items-center">
                      <img
                        src={toAbsoluteUrl("/media/ic_sku.svg")}
                        style={{ width: "16px", height: "16px" }}
                        alt="SKU icon"
                      />

                      <div
                        title={product.productSku || ""}
                        className={`text-secondary-custom fs-14 ml-2`}
                      >
                        {product.productSku || ""}
                      </div>
                      {product.productSku && (
                        <OverlayTrigger
                          overlay={
                            <Tooltip
                              title="#1234443241434"
                              style={{ color: "red" }}
                            >
                              <span>
                                {isCopiedSKU
                                  ? `${formatMessage({
                                      defaultMessage: "Copy thành công",
                                    })}`
                                  : "Copy to clipboard"}
                              </span>
                            </Tooltip>
                          }
                        >
                          <div
                            className="ml-2"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              onCopyToClipBoard(product.productSku);
                            }}
                            style={{ cursor: "pointer" }}
                          >
                            <i className="far fa-copy fs-12"></i>
                          </div>
                        </OverlayTrigger>
                      )}
                    </div>
                  </td>

                  <td style={{ fontSize: "14px", textAlign: "center" }}>
                    {formatNumberToCurrency(product.productPrice)} đ
                  </td>
                  <td style={{ fontSize: "14px", textAlign: "center" }}>
                    {product.productCommissionRate}%
                  </td>
                  <td style={{ fontSize: "14px", textAlign: "center" }}>
                    <div
                      onClick={() =>
                        isActiveCampaign && handleGetLink(product?.productRefId)
                      }
                      style={{
                        cursor: isActiveCampaign ? "pointer" : "not-allowed",
                        opacity: isActiveCampaign ? 1 : 0.6,
                      }}
                      className={`ml-2 ${
                        isActiveCampaign ? "text-primary" : "text-muted"
                      }`}
                    >
                      <i
                        style={{ fontSize: 12 }}
                        className={`far fa-copy mr-2 ${
                          isActiveCampaign ? "text-primary" : "text-muted"
                        }`}
                      ></i>
                      {formatMessage({ defaultMessage: "Lấy Link" })}
                    </div>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
      {!error && (
        <Pagination
          page={page}
          totalPage={totalPage}
          loading={loadingCampaignDetail}
          limit={limit}
          totalRecord={totalRecord}
          count={dataListProduct?.length}
          basePath={`/affiliate/campagin-detail`}
          emptyTitle={formatMessage({
            defaultMessage: "Không tìm thấy sản phẩm phù hợp",
          })}
        />
      )}
      <Modal
        show={openModalExportExcel}
        aria-labelledby="export-options-modal"
        centered
        backdrop="static"
        onHide={() => setOpenModalExportExcel(false)}
      >
        <Modal.Header>
          <h5 className="modal-title font-weight-bolder text-dark">
            {formatMessage({ defaultMessage: "Xuất File" })}
          </h5>
        </Modal.Header>
        <Modal.Body className="overlay overlay-block cursor-default">
          <div className="font-size-lg mb-4">
            {formatMessage({ defaultMessage: "Chọn loại xuất file:" })}
          </div>
          <div className="d-flex flex-column">
            <div className="radio-inline mb-2">
              <label className="radio radio-lg">
                <input
                  type="radio"
                  name="exportOption"
                  checked={exportOption === "current"}
                  onChange={() => setExportOption("current")}
                />
                <span></span>
                {formatMessage({ defaultMessage: "Trang hiện tại" })} (
                {dataListProduct?.length} sản phẩm)
              </label>
            </div>
            <div className="radio-inline mb-2">
              <label className="radio radio-lg">
                <input
                  type="radio"
                  name="exportOption"
                  checked={exportOption === "all"}
                  onChange={() => setExportOption("all")}
                />
                <span></span>
                {formatMessage({ defaultMessage: "Tất cả sản phẩm" })} (
                {totalRecord} sản phẩm)
              </label>
            </div>
            <div className="radio-inline">
              <label className="radio radio-lg">
                <input
                  type="radio"
                  name="exportOption"
                  checked={exportOption === "selected"}
                  onChange={() => setExportOption("selected")}
                />
                <span></span>
                {formatMessage({ defaultMessage: "Sản phẩm đã chọn" })} (
                {ids.length} sản phẩm)
              </label>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="form-group mb-0">
            <button
              type="button"
              className="btn btn-light btn-elevate mr-3"
              style={{ minWidth: 100 }}
              onClick={() => setOpenModalExportExcel(false)}
            >
              <span className="font-weight-boldest">
                {formatMessage({ defaultMessage: "Huỷ" })}
              </span>
            </button>
            <button
              type="button"
              className="btn btn-primary font-weight-bold"
              style={{ minWidth: 100 }}
              onClick={handleExportFile}
              disabled={exportOption === "selected" && ids.length === 0}
            >
              <span className="font-weight-boldest">
                {formatMessage({ defaultMessage: "Đồng ý" })}
              </span>
            </button>
          </div>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Table;
