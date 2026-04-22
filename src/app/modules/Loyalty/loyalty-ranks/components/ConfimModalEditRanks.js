import RankConfirmModal from "./RankConfirmModal";

const ConfimModalEditRanks = ({ show, onHide, onConfirm, rankData, newMinAccumulatedValue, isUpdatingRank }) => {
  return (
    <RankConfirmModal
      show={show}
      onHide={onHide}
      onConfirm={onConfirm}
      action="update"
      rankData={rankData}
      newMinAccumulatedValue={newMinAccumulatedValue}
      isUpdatingRank={isUpdatingRank}
    />
  );
};

export default ConfimModalEditRanks;