import React, { useState, useEffect } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import queryString from 'querystring';
import { useIntl } from 'react-intl';

const CollectionActionBar = ({ onCreateClick }) => {
  const { formatMessage } = useIntl();
  const history = useHistory();
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1));
  
  const qParam = params.search || '';
  const [search, setSearch] = useState(qParam);

  // Sync search state with URL params when params change
  useEffect(() => {
    setSearch(qParam);
  }, [qParam]);

  return (
    <div className="d-flex align-items-center justify-content-between w-100 mb-4">
      <div className="col-4 input-icon" style={{ height: 'fit-content', paddingLeft: 0 }}>
        <input
          type="text"
          className="form-control"
          placeholder={formatMessage({ defaultMessage: 'Tìm kiếm collection' })}
          style={{ height: 37 }}
          onBlur={(e) => {
            history.push(`${location.pathname}?${queryString.stringify({
              ...params,
              page: 1,
              search: e.target.value || undefined
            })}`);
          }}
          value={search || ''}
          onChange={(e) => {
            setSearch(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.keyCode === 13) {
              history.push(`${location.pathname}?${queryString.stringify({
                ...params,
                page: 1,
                search: e.target.value || undefined
              })}`);
            }
          }}
        />
        <span><i className="flaticon2-search-1 icon-md ml-6 mr-2"></i></span>
      </div>
      <div className="d-flex align-items-center">
        <button
          type="button"
          className="btn btn-primary"
          onClick={onCreateClick}
        >
          {formatMessage({ defaultMessage: 'Thêm Collection' })}
        </button>
      </div>
    </div>
  );
};

export default CollectionActionBar;
