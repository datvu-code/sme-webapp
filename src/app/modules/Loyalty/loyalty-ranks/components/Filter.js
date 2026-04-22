import { useIntl } from "react-intl";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { Button } from "../../../../../ui/common";

const Filter = ({ setShowCreateModal }) => {
  const { formatMessage } = useIntl();
  return (
    <div className="d-flex justify-content-end mb-6">
      <AuthorizationWrapper keys={["loyalty_ranks_view"]}>
        <Button size="default" variant="primary" onClick={() => setShowCreateModal(true)}>
          {formatMessage({ defaultMessage: "Thêm hạng" })}
        </Button>
      </AuthorizationWrapper>
    </div>
  );
};

export default Filter;
