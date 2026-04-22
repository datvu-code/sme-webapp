import React, { useMemo, memo, useState, useCallback, useEffect } from "react";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import { useIntl } from "react-intl";
import { Dropdown, Modal } from "react-bootstrap";
import Pagination from "../../../../components/Pagination";
import query_affCampaigns from "../../../../graphql/query_affCampaigns";
import { useMutation, useQuery } from "@apollo/client";
import mutate_affDeleteCampaign from "../../../../graphql/mutate_affDeleteCampaign";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "./LoadingDialog";
import { useStatusAffiliateCampaign } from "./constants";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import useStoresWithChannels from "./ultils";
import mutate_affGenerateWebLink from "../../../../graphql/mutate_affGenerateWebLink";

const Table = memo(
  ({
    limit,
    page,
    variables,
    refetchCampaignStatusCount,
    dataCampaignStatusCount,
    loadingDataCampaignStatusCount,
    errorDataCampaignStatusCount,
  }) => {
    const history = useHistory();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const [openModalDelete, setOpenModalDelete] = useState(false);
    const [campaignToDelete, setCampaignToDelete] = useState(null);
    const [isCopiedOrder, setIsCopiedOrder] = useState(false);

    const STATUS_TABS = useStatusAffiliateCampaign();

    const {
      storesWithChannels,
      loadingStoresWithChannels,
      errorStoresWithChannels,
    } = useStoresWithChannels();

    // Call API: Danh sách chiến dịch
    const {
      data: dataListCampaign,
      loading: loadingDataListCampaign,
      refetch: refetchListCampaign,
      error: errorListCampaign,
    } = useQuery(query_affCampaigns, {
      variables,
      fetchPolicy: "cache-and-network",
    });

    console.log(dataListCampaign)

    const { error, loading, refetch, dataCampaigns } = useMemo(() => {
      const items = dataListCampaign?.affCampaigns?.success
        ? dataListCampaign?.affCampaigns?.data?.items ?? []
        : [];

      return {
        error: errorListCampaign,
        loading: loadingDataListCampaign,
        refetch: refetchListCampaign,
        dataCampaigns: items,
      };
    }, [dataListCampaign, loadingDataListCampaign, errorListCampaign]);

    // === Handler Functions ===

    const handleStatusChange = (statusValue) => {
      const type = statusValue === "all" ? undefined : statusValue;
      const queryParams = _.omit({ ...params, page: 1, type }, []);
      history.push(
        `/affiliate/campagin-management?${queryString.stringify(queryParams)}`
      );
    };

    const handleEdit = (id) => history.push(`/affiliate/edit?campaignId=${id}`);

    const handleViewDetail = (id) =>
      history.push(`/affiliate/campagin-detail?campaignId=${id}`);

    const [deleteCampaign, { loading: deleteLoading }] = useMutation(
      mutate_affDeleteCampaign,
      {
        fetchPolicy: "no-cache",
        onCompleted: (data) => {
          const response = data?.affDeleteCampaign;
          const success = response?.success;

          addToast(
            success
              ? formatMessage({ defaultMessage: "Xoá chiến dịch thành công" })
              : response?.message || "Xoá chiến dịch thất bại",
            { appearance: success ? "success" : "error" }
          );

          if (success) {
            refetchListCampaign();
            refetchCampaignStatusCount();
          }

          setOpenModalDelete(false);
          setCampaignToDelete(null);
        },
        onError: (error) => {
          addToast(error.message, { appearance: "error" });
          setOpenModalDelete(false);
        },
      }
    );

    const handleDeleteCampaign = (id) => {
      setCampaignToDelete(id);
      setOpenModalDelete(true);
    };

    const handleConfirmDeleteCampaign = () => {
      if (campaignToDelete) {
        deleteCampaign({ variables: { id: campaignToDelete } });
      }
    };

    const handleCancelDelete = () => {
      setOpenModalDelete(false);
      setCampaignToDelete(null);
    };

    const handleGetLink = (id) => {
      history.push(`/affiliate/generate-link-affiliate?campaignId=${id}`);
    };
    const [
      getAffiliateWebLink,
      { loading: loadingAffiliateWebLink },
    ] = useMutation(mutate_affGenerateWebLink, {
      fetchPolicy: "no-cache",
      onCompleted: (data) => {
        const response = data?.affGenerateWebLink;
        const success = response?.success;
        const url = response?.data?.url;

        if (success && url) {
          navigator.clipboard
            .writeText(url)
            .then(() => {
              setIsCopiedOrder(true);
              addToast("Link đã được copy vào clipboard", {
                appearance: "success",
              });
              setTimeout(() => setIsCopiedOrder(false), 1500);
            })
            .catch(() => {
              addToast("Copy link thất bại", { appearance: "error" });
            });
        }
      },
      onError: (error) => {
        console.log(error)
        addToast(error.message, { appearance: "error" });
      },
    });

    const handleGetLinkCampaignTypeStore = (campaignId) => {
      getAffiliateWebLink({
        variables: {
          campaignId: campaignId,
        },
      });
    };

    const handleTrackPerformance = (campaignId) => {
      // Add your performance tracking logic here
    };

    const totalRecord = dataListCampaign?.affCampaigns?.data?.total ?? 0;
    let totalPage = Math.ceil(totalRecord / limit);

    function formatTimestamp(timestamp) {
      const milliseconds = timestamp * 1000;
      const date = new Date(milliseconds);

      const day = ("0" + date.getDate()).slice(-2);
      const month = ("0" + (date.getMonth() + 1)).slice(-2);
      const year = date.getFullYear();

      const hours = ("0" + date.getHours()).slice(-2);
      const minutes = ("0" + date.getMinutes()).slice(-2);

      return `${day}/${month}/${year} ${hours}:${minutes}`;
    }

    // Render dropdown actions based on campaign status
    const renderActions = (campaign) => {
      const isProductCampaign = campaign.campaignType === "product";
      const isStoreCampaign = campaign.campaignType === "store";

      const getLinkItem = (
        <Dropdown.Item
          onClick={() =>
            isProductCampaign
              ? handleGetLink(campaign.id)
              : handleGetLinkCampaignTypeStore(campaign.id)
          }
        >
          {formatMessage({ defaultMessage: "Lấy link" })}
        </Dropdown.Item>
      );

      switch (campaign.status) {
        case "pending":
          return (
            <>
              <Dropdown.Item onClick={() => handleViewDetail(campaign.id)}>
                {formatMessage({ defaultMessage: "Xem chi tiết" })}
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleEdit(campaign.id)}>
                {formatMessage({ defaultMessage: "Chỉnh sửa" })}
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleDeleteCampaign(campaign.id)}>
                {formatMessage({ defaultMessage: "Xóa" })}
              </Dropdown.Item>
            </>
          );
        case "active":
          return (
            <>
              <Dropdown.Item onClick={() => handleViewDetail(campaign.id)}>
                {formatMessage({ defaultMessage: "Xem chi tiết" })}
              </Dropdown.Item>
              {(isProductCampaign || isStoreCampaign) && getLinkItem}
            </>
          );
        case "completed":
          return (
            <>
              <Dropdown.Item onClick={() => handleViewDetail(campaign.id)}>
                {formatMessage({ defaultMessage: "Xem chi tiết" })}
              </Dropdown.Item>
              <Dropdown.Item
                onClick={() => handleTrackPerformance(campaign.id)}
              >
                {formatMessage({ defaultMessage: "Theo dõi hiệu quả" })}
              </Dropdown.Item>
            </>
          );
        default:
          return null;
      }
    };

    return (
      <>
        <div
          className="row mt-5 mb-4"
          style={{
            zIndex: 1,
            position: "sticky",
            top: 45,
            background: "#fff",
          }}
        >
          <div className="col-12 d-flex justify-content-between align-items-center mb-1">
            <div>
              <ul
                className="nav nav-tabs"
                id="TabCampaignAffilate"
                role="tablist"
              >
                {Object.values(STATUS_TABS).map((status) => {
                  const isActive =
                    status.value === params?.type ||
                    (!params?.type && status.value === "all");

                  const count = dataCampaignStatusCount[status.value] ?? 0;

                  return (
                    <li
                      className={`nav-item ${isActive ? "active" : ""}`}
                      key={status.value}
                      style={{ cursor: "pointer" }}
                    >
                      <div
                        className={`nav-link ${isActive ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleStatusChange(status.value);
                        }}
                      >
                        {status.label} ({count})
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <AuthorizationWrapper keys={["affiliate_management_create"]}>
              <button
                className="btn btn-primary btn-elevate"
                onClick={(e) => {
                  e.preventDefault();
                  history.push(`/affiliate/create-campaign`);
                }}
              >
                {formatMessage({ defaultMessage: "TẠO CHIẾN DỊCH AFFILIATE" })}
              </button>
            </AuthorizationWrapper>
          </div>
        </div>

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
          <table className="table table-borderless product-list table-vertical-center fixed">
            <thead
              style={{
                position: "sticky",
                top: `85px`,
                zIndex: 1,
                background: "#F3F6F9",
                fontWeight: "bold",
                fontSize: "14px",
                borderBottom: "1px solid gray",
                borderLeft: "1px solid #d9d9d9",
              }}
            >
              <tr className="font-size-lg">
                <th style={{ fontSize: "14px" }} width="24%">
                  {formatMessage({ defaultMessage: "Tên chiến dịch" })}
                </th>
                <th
                  style={{ fontSize: "14px", textAlign: "center" }}
                  width="16%"
                >
                  {formatMessage({ defaultMessage: "Gian hàng" })}
                </th>
                <th
                  style={{ fontSize: "14px", textAlign: "center" }}
                  width="16%"
                >
                  {formatMessage({ defaultMessage: "Sản phẩm" })}
                </th>
                <th
                  style={{ fontSize: "14px", textAlign: "center" }}
                  width="16%"
                >
                  {formatMessage({ defaultMessage: "Thời gian" })}
                </th>
                <th
                  style={{ fontSize: "14px", textAlign: "center" }}
                  width="16%"
                >
                  {formatMessage({ defaultMessage: "Trạng thái" })}
                </th>
                <th
                  style={{ fontSize: "14px", textAlign: "center" }}
                  width="12%"
                >
                  {formatMessage({ defaultMessage: "Thao tác" })}
                </th>
              </tr>
            </thead>
            <tbody style={{ position: "relative" }}>
              {loading && (
                <tr>
                  <div
                    className="text-center w-100 mt-4"
                    style={{ position: "absolute" }}
                  >
                    <span className="ml-3 spinner spinner-primary"></span>
                  </div>
                </tr>
              )}
              {!!error && !loading && (
                <tr>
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
                          defaultMessage:
                            "Xảy ra lỗi trong quá trình tải dữ liệu",
                        })}
                      </p>
                      <button
                        className="btn btn-primary btn-elevate"
                        style={{ width: 100 }}
                        onClick={(e) => {
                          e.preventDefault();
                          refetchListCampaign() && refetchCampaignStatusCount();
                        }}
                      >
                        {formatMessage({ defaultMessage: "Tải lại" })}
                      </button>
                    </div>
                  </div>
                </tr>
              )}
              {!error &&
                !loading &&
                dataCampaigns?.map((campaign, index) => {
                  const store = storesWithChannels.find(
                    (storeWithChannel) =>
                      storeWithChannel.id == campaign.storeId
                  );
                  return (
                    <tr
                      key={campaign.id}
                      style={{
                        position: "relative",
                        paddingBottom: "10px",
                        minHeight: "100px",
                      }}
                    >
                      <td style={{ fontSize: "14px" }}>
                        <div>{campaign.name}</div>
                        <div style={{ color: "rgba(130, 130, 130, 1)" }}>
                          ID:{campaign.id}
                        </div>
                      </td>
                      <td style={{ fontSize: "14px", textAlign: "center" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {store ? (
                            <>
                              {store.channel && store.channel.logo_asset_url && (
                                <img
                                  src={store.channel?.logo_asset_url}
                                  alt={store.channel?.name}
                                  className="mr-1"
                                  style={{
                                    width: 25,
                                    height: 25,
                                    objectFit: "contain",
                                  }}
                                />
                              )}
                              <span>{store.name || "Không xác định"}</span>
                            </>
                          ) : (
                            <span>
                              {formatMessage({
                                defaultMessage: "Không xác định",
                              })}
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ fontSize: "14px", textAlign: "center" }}>
                        {campaign.campaignType === "store"
                          ? "Toàn gian hàng"
                          : campaign?.campaignItemsCount}
                      </td>
                      <td style={{ fontSize: "14px", textAlign: "center" }}>
                        {campaign?.endDate ? (
                          <>
                            <p>{`${formatTimestamp(campaign?.startDate)} -`}</p>
                            <p>{`${formatTimestamp(campaign?.endDate)}`}</p>
                          </>
                        ) : (
                          <p>{`Từ ngày ${formatTimestamp(
                            campaign?.startDate
                          )}`}</p>
                        )}
                      </td>

                      <td style={{ fontSize: "14px", textAlign: "center" }}>
                        {campaign?.status === "pending"
                          ? "Sắp diễn ra"
                          : campaign.status === "active"
                            ? "Đang diễn ra"
                            : campaign.status === "completed"
                              ? "Đã kết thúc"
                              : "Không xác định"}
                      </td>

                      <td style={{ fontSize: "14px", textAlign: "center" }}>
                        <Dropdown drop="down">
                          <Dropdown.Toggle className="btn-outline-secondary">
                            {formatMessage({ defaultMessage: `Chọn` })}
                          </Dropdown.Toggle>
                          <Dropdown.Menu style={{ zIndex: 99 }}>
                            {renderActions(campaign)}
                          </Dropdown.Menu>
                        </Dropdown>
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
              loading={loading}
              limit={limit}
              totalRecord={totalRecord}
              count={dataCampaigns?.length}
              basePath={"/affiliate/campagin-management"}
              emptyTitle={formatMessage({
                defaultMessage: "Không tìm thấy chiến dịch phù hợp",
              })}
            />
          )}
          <Modal
            show={openModalDelete}
            aria-labelledby="example-modal-sizes-title-sm"
            className="bd-example-modal-sm"
            centered
            backdrop={"static"}
          >
            <Modal.Header className="font-size-lg font-weight-bolder text-dark">
              {formatMessage({
                defaultMessage: "Bạn có chắc chắn muốn xóa chiến dịch này ?",
              })}
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default text-size-lg">
              <div className="mb-4">
                {formatMessage({
                  defaultMessage:
                    "Chiến dịch sẽ bị xóa vĩnh viễn khỏi danh sách",
                })}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <div className="form-group mb-0">
                <button
                  type="button"
                  className="btn btn-light btn-elevate mr-3"
                  style={{ minWidth: 100 }}
                  onClick={handleCancelDelete}
                  disabled={deleteLoading}
                >
                  <span className="font-weight-boldest">
                    {formatMessage({
                      defaultMessage: "Hủy",
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  className={`btn btn-primary font-weight-bold `}
                  style={{ minWidth: 100 }}
                  onClick={handleConfirmDeleteCampaign}
                  disabled={deleteLoading}
                >
                  <span className="font-weight-boldest">
                    {formatMessage({
                      defaultMessage: "Đồng ý",
                    })}
                  </span>
                </button>
              </div>
            </Modal.Footer>
          </Modal>
          <LoadingDialog show={deleteLoading || loadingAffiliateWebLink} />
        </div>
      </>
    );
  }
);

export default Table;
