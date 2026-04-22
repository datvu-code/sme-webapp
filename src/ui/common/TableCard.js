import React, { memo } from 'react';
import { useIntl } from 'react-intl';
import TableUpbaseAdvanced from '../components/TableUpbaseAdvanced';
import Pagination from './Pagination';

const TableCard = memo(({
  columns = [],
  data = [],
  rowKey = 'id',
  showHeader = true,
  tableLayout,
  className,
  style,
  cardTitle,
  cardFooter,
  cardClassName,
  cardTitleRowStyle,
  cardTitleRowClassName,
  rowSelection,
  stickyHeaderTop,
  emptyText,
  loading,
  loadingContent,
  error,
  errorContent,
  pagination,
}) => {
  const { formatMessage } = useIntl();

  const defaultEmptyText = (
    <div className="tw-flex tw-flex-col tw-items-center tw-justify-center tw-py-10">
      <span className="tw-text-gray-400">
        {formatMessage({ defaultMessage: 'Không có dữ liệu' })}
      </span>
    </div>
  );

  const defaultLoadingContent = (
    <div className="tw-flex tw-items-center tw-justify-center tw-w-full tw-py-10">
      <span className="spinner spinner-primary"></span>
    </div>
  );

  return (
    <div className={className} style={style}>
      {loading && (loadingContent || defaultLoadingContent)}

      {!!error && !loading && errorContent}

      {!loading && !error && (
        <TableUpbaseAdvanced
          className="tw-mb-4"
          columns={columns}
          data={data}
          rowKey={rowKey}
          showHeader={showHeader}
          tableLayout={tableLayout}
          cardTitle={cardTitle}
          cardFooter={cardFooter}
          cardClassName={cardClassName}
          cardTitleRowStyle={cardTitleRowStyle}
          cardTitleRowClassName={cardTitleRowClassName}
          rowSelection={rowSelection}
          stickyHeaderTop={stickyHeaderTop}
          emptyText={emptyText || defaultEmptyText}
        />
      )}

      {pagination && !error && (
        <Pagination {...pagination} />
      )}
    </div>
  );
});

export default TableCard;
