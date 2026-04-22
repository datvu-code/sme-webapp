import React from 'react';
import clsx from 'clsx';

import { COLLECTION_TYPE } from '../constants/collectionConstants';

const TypeBadge = ({ type }) => {
  const getBadgeConfig = () => {
    // Handle both lowercase and uppercase types
    const normalizedType = type?.toUpperCase();
    
    switch (normalizedType) {
      case 'MANUAL':
      case COLLECTION_TYPE.MANUAL:
        return {
          label: 'Thủ công',
          className: 'badge badge-success'
        };
      case 'AUTO':
      case COLLECTION_TYPE.AUTO:
        return {
          label: 'Tự động',
          className: 'badge badge-warning'
        };
      default:
        return {
          label: type,
          className: 'badge badge-secondary'
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <span className={clsx(config.className, 'badge')}>
      {config.label}
    </span>
  );
};

export default TypeBadge;
