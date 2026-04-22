import { useIntl } from "react-intl";
import { useSubheader } from "../../../../_metronic/layout";
import { useLayoutEffect } from "react";
import { Helmet } from "react-helmet";
import { useLocation, useHistory } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import queryString from "querystring";
import { useState, useEffect } from "react";
import ModalCreateRanks from "./components/ModalCreateRanks";
import ModalUpdateRanks from "./components/ModalUpdateRanks";
import {
  Card,
  CardBody,
  LoadingDialog,
} from "../../../../_metronic/_partials/controls";
import TableRanks from "./components/TableRanks";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import { Button } from "../../../../ui/common";
import ConfirmModalDeleteRanks from "./components/ConfirmModalDeleteRanks";
import useGetRanks from "../hooks/useGetRanks";
import useRemoveRank from "../hooks/useRemoveRank";
import ConfimModalEditRanks from "./components/ConfimModalEditRanks";
import useUpdateRank from "../hooks/useUpdateRank";

const LoyaltyRanks = () => {
  const { formatMessage } = useIntl();
  const { setBreadcrumbs } = useSubheader();
  const location = useLocation();
  const history = useHistory();
  const { addToast } = useToasts();
  const params = queryString.parse(location.search.slice(1, 100000));

  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: formatMessage({
          defaultMessage: "Hạng khách hàng",
        }),
      },
    ]);
  }, [setBreadcrumbs, formatMessage]);

  const [page, setPage] = useState(parseInt(params?.page) || 1);
  const [pageSize, setPageSize] = useState(parseInt(params?.limit) || 25);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedRankData, setSelectedRankData] = useState(null);
  const [idDeleteRank, setIdDeleteRank] = useState(null);
  const [lowerRank, setLowerRank] = useState(null);
  const [higherRank, setHigherRank] = useState(null);
  const [showConfirmModalEditRank, setShowConfirmModalEditRank] = useState(
    false
  );
  const [showConfirmModalDeleteRank, setShowConfirmModalDeleteRank] = useState(
    false
  );
  const [pendingUpdateValues, setPendingUpdateValues] = useState(null);
  useEffect(() => {
    const newPage = parseInt(params?.page) || 1;
    const newPageSize = parseInt(params?.limit) || 25;

    if (newPage !== page) {
      setPage(newPage);
    }
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
    }
  }, [location.search, params, page, pageSize]);
  const {
    dataRanks: dataRanksData,
    loadingRanks,
    refetchRanks,
  } = useGetRanks({ page, pageSize });
  const dataRanks = dataRanksData?.lsRanks?.data?.items;
  const totalPages = dataRanksData?.lsRanks?.data?.totalPages;
  const total = dataRanksData?.lsRanks?.data?.total;
  const { removeRank, removeRankLoading, removeRankError } = useRemoveRank();
  const { updateRank, isUpdatingRank } = useUpdateRank();

  const handleDeleteRank = (rankData) => {
    const id = rankData.id;
    setIdDeleteRank(id);
    setSelectedRankData(rankData);
    setShowConfirmModalDeleteRank(true);
  };

  const handleConfirmDeleteRank = async () => {
    try {
      const result = await removeRank(idDeleteRank);
      if (result.errors && result.errors.length > 0) {
        addToast(
          result.errors[0]?.message ||
          formatMessage({ defaultMessage: "Xóa hạng thành viên thất bại" }),
          { appearance: "error" }
        );
      }
      else if (result.data?.lsRemoveRank?.success == false) {
        addToast(
          result.data.lsRemoveRank.message ||
          formatMessage({ defaultMessage: "Xóa hạng thành viên thất bại" }),
          { appearance: "error" }
        );
      }
      else if (result.data?.lsRemoveRank?.success) {
        addToast(
          formatMessage({ defaultMessage: "Xóa hạng thành viên thành công" }),
          { appearance: "success" }
        );
        refetchRanks();
        setShowConfirmModalDeleteRank(false);
        setIdDeleteRank(null);
      } else {
        addToast(
          formatMessage({ defaultMessage: "Xóa hạng thành viên thất bại" }),
          { appearance: "error" }
        );
      }
    } catch (error) {
      addToast(
        formatMessage({ defaultMessage: "Xóa hạng thành viên thất bại" }),
        { appearance: "error" }
      );
    }
  };

  const handleEditRank = (rankData, lowerRank, higherRank) => {
    setLowerRank(lowerRank);
    setHigherRank(higherRank);
    setSelectedRankData(rankData);
    setShowUpdateModal(true);
  };

  const handleConfirmEditRank = async () => {
    setShowConfirmModalEditRank(false);
    try {
      const updateRankInput = {
        name: pendingUpdateValues?.name,
        description: pendingUpdateValues?.description || "",
        minAccumulatedValue: Number(pendingUpdateValues?.minAccumulatedValue),
        logo: pendingUpdateValues?.logo,
        color: pendingUpdateValues?.color || "",
      };
      const result = await updateRank(selectedRankData.id, updateRankInput);
      if (result.data?.lsUpdateRank?.success) {
        addToast(
          formatMessage({
            defaultMessage: "Chỉnh sửa hạng thành viên thành công",
          }),
          { appearance: "success" }
        );
        refetchRanks();
        setShowConfirmModalEditRank(false);
        setShowUpdateModal(false);
      }
      else {
        addToast(
          result.data?.lsUpdateRank?.message ||
          formatMessage({ defaultMessage: "Chỉnh sửa hạng thành viên thất bại" }),
          { appearance: "error" }
        );
      }
    } catch (error) {
      addToast(
        formatMessage({ defaultMessage: "Chỉnh sửa hạng thành viên thất bại" }),
        { appearance: "error" }
      );
    }
    setSelectedRankData(null);
    setPendingUpdateValues(null);
    setShowConfirmModalEditRank(false);
    refetchRanks();
  };

  const handleBackToEdit = () => {
    setShowConfirmModalEditRank(false);
    setShowUpdateModal(true);
  };

  const closeUpdateModalForConfirm = () => {
    // Hide update modal but keep selectedRankData and pendingUpdateValues for restoring
    setShowUpdateModal(false);
  };

  return (
    <>
      <LoadingDialog
        show={removeRankLoading}
        text={formatMessage({ defaultMessage: "Đang xóa hạng thành viên" })}
      />
      <Helmet
        titleTemplate={`UpS - ${formatMessage({
          defaultMessage: "Hạng khách hàng",
        })}`}
        defaultTitle={`UpS - ${formatMessage({
          defaultMessage: "Hạng khách hàng",
        })}`}
      />
      <div className="d-flex justify-content-end align-items-center mb-4">
        <AuthorizationWrapper keys={["loyalty_ranks_view"]}>
          <Button size="default" variant="primary" onClick={() => setShowCreateModal(true)}>
            {formatMessage({ defaultMessage: "Thêm hạng" })}
          </Button>
        </AuthorizationWrapper>
      </div>
      <Card>
        <CardBody>
          <TableRanks
            page={page}
            totalPage={totalPages}
            loading={loadingRanks}
            limit={pageSize}
            totalRecord={total}
            handleDeleteRank={handleDeleteRank}
            handleEditRank={handleEditRank}
            dataRanks={dataRanks}
            refetch={refetchRanks}
          />
        </CardBody>
        {showCreateModal && (
          <ModalCreateRanks
            show={showCreateModal}
            onHide={() => setShowCreateModal(false)}
            refetchRanks={refetchRanks}
          />
        )}
        {showUpdateModal && (
          <ModalUpdateRanks
            show={showUpdateModal && !showConfirmModalEditRank}
            onHide={() => {
              setShowUpdateModal(false);
              setSelectedRankData(null);
            }}
            onCloseForConfirm={closeUpdateModalForConfirm}
            rankData={selectedRankData}
            refetchRanks={refetchRanks}
            setShowConfirmModalEditRank={setShowConfirmModalEditRank}
            setPendingUpdateValues={setPendingUpdateValues}
            pendingUpdateValues={pendingUpdateValues}
            lowerRank={lowerRank}
            higherRank={higherRank}
          />
        )}
        {showConfirmModalEditRank && (
          <ConfimModalEditRanks
            show={showConfirmModalEditRank}
            onHide={handleBackToEdit}
            onConfirm={handleConfirmEditRank}
            isUpdatingRank={isUpdatingRank}
            rankData={selectedRankData}
            newMinAccumulatedValue={pendingUpdateValues?.minAccumulatedValue}
          />
        )}
        {showConfirmModalDeleteRank && (
          <ConfirmModalDeleteRanks
            show={showConfirmModalDeleteRank}
            onHide={() => setShowConfirmModalDeleteRank(false)}
            onConfirm={handleConfirmDeleteRank}
            rankData={selectedRankData}
          />
        )}
      </Card>
    </>
  );
};

export default LoyaltyRanks;
