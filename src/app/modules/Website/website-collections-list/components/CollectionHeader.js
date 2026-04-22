import React from 'react';
import { useIntl } from 'react-intl';

const CollectionHeader = () => {
  const { formatMessage } = useIntl();

  return (
    <div>
      <h5 className="card-title">
        {formatMessage({ defaultMessage: 'Danh sách Collection' })}
      </h5>
    </div>
  );
};

export default CollectionHeader;
