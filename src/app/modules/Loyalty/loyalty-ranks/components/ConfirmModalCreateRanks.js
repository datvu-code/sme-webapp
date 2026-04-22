import RankConfirmModal from "./RankConfirmModal";

const ConfirmModalCreateRanks = ({ show, onHide, onConfirm, rankData }) => {
  return (
    <RankConfirmModal
      show={show}
      onHide={onHide}
      onConfirm={onConfirm}
      action="create"
      rankData={rankData}
      newMinAccumulatedValue={rankData?.minAccumulatedValue}
    />
  );
};

export default ConfirmModalCreateRanks;
