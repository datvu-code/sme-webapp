import React, { useCallback } from "react";
import { useIntl } from "react-intl";
import Table from "rc-table";
import "rc-table/assets/index.css";
import Pagination from "@/ui/common/Pagination";
import "./css/TableBasic.css";

const DEFAULT_EMPTY_MESSAGE = "Chưa có dữ liệu";
const DEFAULT_ERROR_MESSAGE = "Xảy ra lỗi trong quá trình tải dữ liệu";
const DEFAULT_RETRY_LABEL = "Tải lại";

const WRAPPER_CLASS_INNER_PADDING = "table-basic-inner-padding-x";

/** Number of leaf columns (header has this many th cells) */
function getColumnsLeafCount(columns) {
  if (!columns?.length) return 0;
  let count = 0;
  for (const col of columns) {
    if (col == null) continue;
    if (col.children?.length) {
      count += getColumnsLeafCount(col.children);
    } else {
      count += 1;
    }
  }
  return count;
}

/** Sum column widths (including children) so empty row can enforce min width when scroll.x is used */
function getColumnsTotalMinWidth(columns) {
  if (!columns?.length) return 0;
  let total = 0;
  for (const col of columns) {
    if (col == null) continue;
    if (col.children?.length) {
      total += getColumnsTotalMinWidth(col.children);
    } else {
      total += typeof col.width === "number" ? col.width : 100;
    }
  }
  return total;
}
const WRAPPER_CLASS_STICKY_HEADER = "table-basic-sticky-header";
const WRAPPER_CLASS_HEADER_ROUND = "table-basic-header-round";
const DEFAULT_HEADER_STICKY_TOP = 60;

export const TABLE_BASIC_DEFAULT_CLASS = "table-basic table table-borderless mb-0";

export function TableBasic({
  columns,
  data,
  renderBody,
  loading = false,
  error = null,
  refetch,
  emptyMessage,
  pagination,
  tableClassName,
  tableStyle = {},
  headerSticky,
  headerStickyTop,
  innerPaddingX = 16,
  enableHorizontalScroll = false,
  components: componentsOverride,
  summary,
  headerRoundRadius,
  expandable,
  tableLayout: tableLayoutProp,
  wrapperStyle,
  rowKey = 'id',
}) {
  const resolvedTableClassName = [TABLE_BASIC_DEFAULT_CLASS, tableClassName].filter(Boolean).join(" ");
  const { formatMessage } = useIntl();
  const leafCount = columns?.length ? getColumnsLeafCount(columns) : 0;
  const colSpan = leafCount + (expandable ? 1 : 0);
  const emptyRowMinWidth = enableHorizontalScroll && columns?.length ? getColumnsTotalMinWidth(columns) : undefined;

  const bodyWrapper = useCallback(
    (wrapperProps) => {
      if (wrapperProps == null) {
        return <tbody />;
      }
      const { children, ...rest } = wrapperProps;
      const emptyMsg = emptyMessage ?? formatMessage({ defaultMessage: DEFAULT_EMPTY_MESSAGE });
      const errorMsg = formatMessage({ defaultMessage: DEFAULT_ERROR_MESSAGE });
      const retryLabel = formatMessage({ defaultMessage: DEFAULT_RETRY_LABEL });

      return (
        <tbody {...rest}>
          {loading && (
            <tr>
              <td colSpan={colSpan} style={{ position: "relative", height: 150 }}>
                <div className="text-center w-100 mt-4" style={{ position: "absolute", left: 0, right: 0 }}>
                  <span className="ml-3 spinner spinner-primary" />
                </div>
              </td>
            </tr>
          )}
          {!!error && !loading && (
            <tr>
              <td colSpan={colSpan}>
                <div className="w-100 text-center mt-8 py-8">
                  <div className="d-flex flex-column justify-content-center align-items-center">
                    <i className="far fa-times-circle text-danger" style={{ fontSize: 48, marginBottom: 8 }} />
                    <p className="mb-6">{errorMsg}</p>
                    {typeof refetch === "function" && (
                      <button
                        className="btn btn-primary btn-elevate"
                        style={{ width: 100 }}
                        onClick={(e) => {
                          e.preventDefault();
                          refetch();
                        }}
                      >
                        {retryLabel}
                      </button>
                    )}
                  </div>
                </div>
              </td>
            </tr>
          )}
          {!error && !loading && (!data || data.length === 0) && (
            <tr>
              <td
                colSpan={colSpan}
                className="text-center py-8 text-muted"
                style={
                  emptyRowMinWidth != null
                    ? { minWidth: emptyRowMinWidth, width: emptyRowMinWidth, boxSizing: "border-box" }
                    : undefined
                }
              >
                {emptyMsg}
              </td>
            </tr>
          )}
          {!error && !loading && data?.length > 0 &&
            (typeof renderBody === "function"
              ? renderBody(data)
              : renderBody != null
                ? renderBody
                : children)}
        </tbody>
      );
    },
    [loading, error, data, colSpan, emptyRowMinWidth, emptyMessage, refetch, renderBody, formatMessage]
  );

  const isSticky =
    headerSticky === true || (headerSticky !== false && headerStickyTop != null);
  const stickyTop = headerStickyTop ?? DEFAULT_HEADER_STICKY_TOP;

  const headerWrapper = useCallback(
    (props) => {
      if (props == null) {
        return <thead />;
      }
      if (!isSticky) {
        return <thead {...props} />;
      }
      return (
        <thead
          {...props}
          style={{
            position: "sticky",
            top: stickyTop,
            zIndex: 2,
            background: "#F3F6F9",
          }}
        />
      );
    },
    [isSticky, stickyTop]
  );

  const components = {
    body: { wrapper: bodyWrapper },
    header: { wrapper: headerWrapper },
    ...componentsOverride,
  };

  const wrapperClassName = [
    innerPaddingX != null ? WRAPPER_CLASS_INNER_PADDING : null,
    isSticky ? WRAPPER_CLASS_STICKY_HEADER : null,
    headerRoundRadius != null ? WRAPPER_CLASS_HEADER_ROUND : null,
  ]
    .filter(Boolean)
    .join(" ");

  const scrollConfig = enableHorizontalScroll ? { x: "max-content" } : undefined;
  const tableLayout = tableLayoutProp ?? (enableHorizontalScroll ? "fixed" : "auto");
  const stickyConfig = isSticky ? { offsetHeader: stickyTop } : undefined;

  const resolvedWrapperStyle = {
    ...(headerRoundRadius != null ? { "--table-basic-header-radius": `${headerRoundRadius}px` } : {}),
  };

  return (
    <div className={wrapperClassName || undefined} style={Object.keys(resolvedWrapperStyle).length ? resolvedWrapperStyle : undefined}>
      {innerPaddingX != null && (
        <style>{`
          .${WRAPPER_CLASS_INNER_PADDING} table th:first-child,
          .${WRAPPER_CLASS_INNER_PADDING} table td:first-child { padding-left: ${innerPaddingX}px !important; }
          .${WRAPPER_CLASS_INNER_PADDING} table th:last-child,
          .${WRAPPER_CLASS_INNER_PADDING} table td:last-child { padding-right: ${innerPaddingX}px !important; }
        `}</style>
      )}
      <Table
        className={resolvedTableClassName}
        style={tableStyle}
        columns={columns}
        data={data ?? []}
        rowKey={rowKey}
        components={components}
        scroll={scrollConfig}
        tableLayout={tableLayout}
        summary={summary}
        expandable={expandable}
        sticky={stickyConfig}
      />
      {pagination && !error && (
        <div className="tw-mt-4">
        <Pagination
          page={pagination.page}
          totalPage={pagination.totalPage}
          limit={pagination.limit}
          totalRecord={pagination.totalRecord}
          count={pagination.count}
          loading={pagination.loading}
          basePath={pagination.basePath}
          showOptions={pagination.showOptions}
          pageParamName={pagination.pageParamName}
          limitParamName={pagination.limitParamName}
        />
        </div>
      )}
    </div>
  );
}
