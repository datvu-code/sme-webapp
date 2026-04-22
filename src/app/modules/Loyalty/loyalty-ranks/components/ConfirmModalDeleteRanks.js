import RankConfirmModal from "./RankConfirmModal";

const ConfirmModalDeleteRanks = ({ show, onHide, onConfirm, rankData }) => {
  return (
    <RankConfirmModal
      show={show}
      onHide={onHide}
      onConfirm={onConfirm}
      action="delete"
      rankData={rankData}
    />
  );
};

export default ConfirmModalDeleteRanks;
