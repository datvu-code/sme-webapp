import React, { memo, useMemo, useCallback, useEffect, useRef, useState } from 'react';
import { Checkbox } from '@/ui/common/Checkbox';

const CHECKBOX_COL_WIDTH = 48;

function getRowKey(record, rowKey, index) {
  if (typeof rowKey === 'function') return rowKey(record);
  if (rowKey) return record[rowKey];
  return record.key ?? index;
}

function buildColGroup(columns, hasSelection) {
  return (
    <colgroup>
      {hasSelection && <col style={{ width: CHECKBOX_COL_WIDTH }} />}
      {columns.map((col, i) => (
        <col
          key={col.key || col.dataIndex || i}
          style={col.width ? { width: col.width } : undefined}
        />
      ))}
    </colgroup>
  );
}

const TableHeader = memo(({ columns, rowSelection, allKeys, tableLayout }) => {
  const hasSelection = !!rowSelection;
  const selectedKeys = rowSelection?.selectedRowKeys || [];
  const isAllSelected = allKeys.length > 0 && allKeys.every((k) => selectedKeys.includes(k));
  const isIndeterminate = !isAllSelected && allKeys.some((k) => selectedKeys.includes(k));

  const handleSelectAll = useCallback(() => {
    if (!rowSelection?.onChange) return;
    if (isAllSelected) {
      rowSelection.onChange(selectedKeys.filter((k) => !allKeys.includes(k)));
    } else {
      const merged = Array.from(new Set([...selectedKeys, ...allKeys]));
      rowSelection.onChange(merged);
    }
  }, [rowSelection, isAllSelected, selectedKeys, allKeys]);

  const alignToClass = (align) => {
    // if (align === 'center') return 'tw-text-center';
    // if (align === 'right') return 'tw-text-right';
    return 'tw-text-left';
  };

  return (
    <table
      className="tw-w-full tw-border-collapse"
      style={{ tableLayout: tableLayout || 'auto' }}
    >
      {buildColGroup(columns, hasSelection)}
      <thead>
        <tr className="tw-text-sm tw-font-medium tw-text-gray-600">
          {hasSelection && (
            <th className="tw-p-4 tw-font-medium tw-text-center">
              <Checkbox
                size="checkbox-md"
                isSelected={isAllSelected}
                indeterminate={isIndeterminate}
                onChange={handleSelectAll}
              />
            </th>
          )}
          {columns.map((col, i) => (
            <th
              key={col.key || col.dataIndex || i}
              className={`tw-p-4 tw-font-semibold ${alignToClass(col.align)} ${col.className || ''}`}
            >
              {col.title}
            </th>
          ))}
        </tr>
      </thead>
    </table>
  );
});

const TableCardRow = memo(({
  record,
  index,
  columns,
  recordKey,
  cardTitle,
  cardFooter,
  cardClassName,
  cardTitleRowStyle,
  cardTitleRowClassName,
  rowSelection,
  tableLayout,
}) => {
  const hasSelection = !!rowSelection;
  const totalCols = columns.length + (hasSelection ? 1 : 0);
  const isSelected = hasSelection && (rowSelection.selectedRowKeys || []).includes(recordKey);

  const checkboxProps = rowSelection?.getCheckboxProps?.(record) || {};

  const handleCheck = useCallback(() => {
    if (!rowSelection?.onChange) return;
    const keys = rowSelection.selectedRowKeys || [];
    const next = isSelected
      ? keys.filter((k) => k !== recordKey)
      : [...keys, recordKey];
    rowSelection.onChange(next);
  }, [rowSelection, isSelected, recordKey]);

  const alignToStyle = (align) => {
    // if (align === 'center') return 'tw-text-center';
    // if (align === 'right') return 'tw-text-right';
    return 'tw-text-left';
  };

  return (
    <table
      className={`tw-w-full tw-border-collapse tw-bg-white tw-rounded-lg tw-shadow-sm tw-overflow-hidden ${cardClassName || ''}`}
      style={{ tableLayout: tableLayout || 'auto' }}
    >
      {buildColGroup(columns, hasSelection)}
      <tbody>
        {cardTitle && (
          <tr
            className={`tw-border-b tw-border-gray-200 ${cardTitleRowClassName || ''}`}
            style={cardTitleRowStyle}
          >
            {hasSelection && (
              <td className="tw-px-4 tw-py-0 tw-align-middle tw-text-center">
                <Checkbox
                  size="checkbox-md"
                  isSelected={isSelected}
                  onChange={handleCheck}
                  {...checkboxProps}
                />
              </td>
            )}
            <td
              colSpan={hasSelection ? columns.length : totalCols}
              className="tw-p-0"
            >
              {cardTitle(record, index)}
            </td>
          </tr>
        )}

        <tr className="tw-align-top">
          {hasSelection && !cardTitle && (
            <td className="tw-py-4">
              <div className="tw-flex tw-justify-center">
                <Checkbox
                  size="checkbox-md"
                  isSelected={isSelected}
                  onChange={handleCheck}
                  {...checkboxProps}
                />
              </div>
            </td>
          )}
          {columns.map((col, colIdx) => {
            const value = col.dataIndex ? record[col.dataIndex] : undefined;
            const cellProps = col.onCell?.(record, index) || {};

            if (cellProps.colSpan === 0) return null;

            const isFirstCol = colIdx === 0;
            const spanForCheckboxCol = isFirstCol && hasSelection && cardTitle ? 2 : undefined;

            return (
              <td
                key={col.key || col.dataIndex || colIdx}
                colSpan={cellProps.colSpan || spanForCheckboxCol}
                className={`tw-px-4 tw-py-4 tw-overflow-hidden ${alignToStyle(col.align)} ${col.className || ''}`}
                style={{ wordBreak: 'break-word', overflowWrap: 'break-word', minWidth: 0 }}
              >
                <div className="tw-min-w-0 tw-overflow-hidden">
                  {col.render ? col.render(value, record, index) : value}
                </div>
              </td>
            );
          })}
        </tr>
        {cardFooter && (
          <tr>
            <td colSpan={totalCols} className="tw-p-0">
              {cardFooter(record, index)}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
});

const TableUpbaseAdvanced = memo(({
  columns = [],
  data = [],
  rowKey = 'id',
  showHeader = true,
  className,
  emptyText,
  tableLayout,
  style,
  cardTitle,
  cardFooter,
  cardClassName,
  cardTitleRowStyle,
  cardTitleRowClassName,
  rowSelection,
  stickyHeaderTop,
}) => {
  const [isStuck, setIsStuck] = useState(false);
  const headerRef = useRef(null);

  const validColumns = useMemo(
    () => columns.filter(Boolean),
    [columns]
  );

  const allKeys = useMemo(
    () => data.map((record, i) => getRowKey(record, rowKey, i)),
    [data, rowKey]
  );

  useEffect(() => {
    if (typeof stickyHeaderTop !== 'number') return;

    const handleScroll = () => {
      if (!headerRef.current) return;
      const rect = headerRef.current.getBoundingClientRect();
      setIsStuck(rect.top <= stickyHeaderTop);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [stickyHeaderTop]);

  const headerContent = showHeader && (
    <TableHeader
      columns={validColumns}
      rowSelection={rowSelection}
      allKeys={allKeys}
      tableLayout={tableLayout}
    />
  );

  return (
    <div className={className} style={style}>
      {showHeader && (typeof stickyHeaderTop === 'number' ? (
        <div
          ref={headerRef}
          style={{
            position: 'sticky',
            top: stickyHeaderTop,
            zIndex: 95,
            background: '#F5F5F5',
          }}
        >
          {headerContent}
        </div>
      ) : (
        headerContent
      ))}

      {data.length === 0 && emptyText ? (
        <div className="tw-bg-white tw-rounded-lg tw-shadow-sm tw-overflow-hidden">
          {emptyText}
        </div>
      ) : (
        <div className="tw-flex tw-flex-col tw-gap-4">
          {data.map((record, index) => {
            const key = getRowKey(record, rowKey, index);
            return (
              <TableCardRow
                key={key}
                record={record}
                index={index}
                columns={validColumns}
                recordKey={key}
                cardTitle={cardTitle}
                cardFooter={cardFooter}
                cardClassName={cardClassName}
                cardTitleRowStyle={cardTitleRowStyle}
                cardTitleRowClassName={cardTitleRowClassName}
                rowSelection={rowSelection}
                tableLayout={tableLayout}
              />
            );
          })}
        </div>
      )}
    </div>
  );
});

TableUpbaseAdvanced.TableHeader = TableHeader;
TableUpbaseAdvanced.TableCardRow = TableCardRow;

export default TableUpbaseAdvanced;
