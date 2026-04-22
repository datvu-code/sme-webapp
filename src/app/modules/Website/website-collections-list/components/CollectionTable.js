import React, { useMemo, useState, useCallback } from 'react';
import { useIntl } from 'react-intl';
import Table from 'rc-table';
import 'rc-table/assets/index.css';
import { Folder } from '@material-ui/icons';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { Dropdown } from 'react-bootstrap';
import TypeBadge from './TypeBadge';
import FacetConditionTags from './FacetConditionTags';

// Switch giống AutoIncreaseBudgetField (đẹp, scale 0.75)
const SimpleSwitch = ({ checked, onChange }) => {
  return (
    <span className="switch" style={{ transform: 'scale(0.75)', transformOrigin: 'right' }}>
      <label style={{ marginBottom: 0 }}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span></span>
      </label>
    </span>
  );
};

const CollectionTable = ({ 
  data = [], 
  onDelete,
  onCopy,
  onStatusChange,
  onMove,
}) => {
  const { formatMessage } = useIntl();
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);

  // Handle expand/collapse
  const handleExpand = useCallback((expanded, record) => {
    if (expanded) {
      setExpandedRowKeys(prev => [...prev, record.id]);
    } else {
      setExpandedRowKeys(prev => prev.filter(id => id !== record.id));
    }
  }, []);

  // Handle status change
  const handleStatusChange = useCallback((recordId, checked) => {
    if (onStatusChange) {
      onStatusChange(recordId, checked);
    }
  }, [onStatusChange]);

  /** Độ sâu tối đa trong cây con (kể cả bản thân). */
  const getMaxDepthInSubtree = useCallback((record) => {
    if (!record) return 0;
    const selfDepth = record._depth ?? 0;
    const childMax = (record.children || []).reduce(
      (max, child) => Math.max(max, getMaxDepthInSubtree(child)),
      0
    );
    return Math.max(selfDepth, childMax);
  }, []);

  /** Subtree có node ở depth >= (myDepth + 2) → không cho move (tránh vượt max depth). */
  const hasDescendantAtDepth2 = useCallback((record) => {
    if (!record) return false;
    const myDepth = record._depth ?? 0;
    return getMaxDepthInSubtree(record) >= myDepth + 2;
  }, [getMaxDepthInSubtree]);

  // Handle delete
  const handleDelete = useCallback((record) => {
    if (onDelete) {
      onDelete(record);
    }
  }, [onDelete]);

  // Handle copy
  const handleCopy = useCallback((record) => {
    if (onCopy) {
      onCopy(record);
    }
  }, [onCopy]);

  // Column definitions
  const columns = useMemo(() => [
    {
      title: (
        <span style={{ display: 'inline-block', paddingLeft: 16 }}>
          {formatMessage({ defaultMessage: 'Tên' })}
        </span>
      ),
      key: 'name',
      render: (value, record) => {
        const isExpanded = expandedRowKeys.includes(record.id);
        const hasChildren = record.children && record.children.length > 0;
        const canExpand = hasChildren;
        const depth = record._depth || 0;
        const isChild = depth > 0;

        const leftPadding = 16 + depth * 16;

        return (
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center',
              paddingLeft: leftPadding
            }}
          >
            {hasChildren ? (
              <Folder 
                onClick={(e) => {
                  if (canExpand) {
                    e.stopPropagation();
                    handleExpand(!isExpanded, record);
                  }
                }}
                style={{ 
                  marginRight: 8, 
                  fontSize: 18, 
                  color: '#666',
                  cursor: canExpand ? 'pointer' : 'default'
                }} 
              />
            ) : isChild ? (
              <clr-icon 
                shape="child-arrow" 
                class="child-arrow" 
                role="none"
                style={{ 
                  marginRight: 8,
                  marginLeft: 15,
                  width: 16,
                  height: 16,
                  marginBottom: 10,
                  display: 'inline-block'
                }}
              >
                <svg 
                  version="1.1" 
                  viewBox="0 0 36 36" 
                  preserveAspectRatio="xMidYMid meet" 
                  xmlns="http://www.w3.org/2000/svg" 
                  xmlnsXlink="http://www.w3.org/1999/xlink" 
                  focusable="false" 
                  role="img"
                  style={{ width: '100%', height: '100%' }}
                >
                  <path 
                    d="M24.82,15.8a1,1,0,0,0-1.41,0,1,1,0,0,0,0,1.41L27.2,21H9V3.78a1,1,0,1,0-2,0V21a2,2,0,0,0,2,2H27.15l-3.74,3.75a1,1,0,0,0,0,1.41,1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29L31,22Z" 
                    className="clr-i-outline clr-i-outline-path-1"
                    fill="currentColor"
                  />
                </svg>
              </clr-icon>
            ) : null}
            <span style={{ fontSize: 14 }}>
              {record.name}
            </span>
          </div>
        );
      },
      align: 'left',
      width: 200,
    },
    {
      title: formatMessage({ defaultMessage: 'Loại' }),
      key: 'type',
      width: 150,
      render: (value, record) => {
        return <TypeBadge type={record.type} />;
      },
      align: 'left',
    },
    {
      title: formatMessage({ defaultMessage: 'Slug' }),
      key: 'slug',
      width: 200,
      render: (value, record) => {
        return <span>{record.slug || '-'}</span>;
      },
      align: 'left',
    },
    {
      title: formatMessage({ defaultMessage: 'Điều kiện' }),
      key: 'facetConditions',
      width: 230,
      render: (value, record) => {
        return <FacetConditionTags facetConditions={record.facetConditions} />;
      },
      align: 'left',
    },
    {
      title: (
        <span style={{ display: 'block', textAlign: 'left', width: '100%' }}>
          {formatMessage({ defaultMessage: 'Số sản phẩm' })}
        </span>
      ),
      key: 'productCount',
      width: 120,
      align: 'left',
      render: (value, record) => {
        return typeof record.productCount === 'number' 
          ? record.productCount.toLocaleString('vi-VN')
          : record.productCount;
      }
    },
    {
      title: (
        <span style={{ display: 'block', textAlign: 'left', width: '100%' }}>
          {formatMessage({ defaultMessage: 'Trạng thái' })}
        </span>
      ),
      key: 'status',
      width: 120,
      align: 'left',
      render: (value, record) => {
        return (
          <div style={{ display: 'flex', justifyContent: 'start', alignItems: 'center', height: '100%' }}>
            <SimpleSwitch
              checked={!record.isPrivate}
              onChange={(checked) => handleStatusChange(record.id, checked)}
            />
          </div>
        );
      }
    },
    {
      title: null,
      key: 'action',
      width: 50,
      align: 'left',
      render: (value, record) => {
        return (
          <Dropdown drop="down" alignRight>
            <Dropdown.Toggle
              variant="link"
              className="dropdown-toggle-no-arrow"
              style={{
                padding: 0,
                border: 'none',
                background: 'transparent',
                textDecoration: 'none'
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#000" viewBox="0 0 16 16" style={{ cursor: 'pointer' }}>
                <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0" />
              </svg>
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item
                className="mb-1 d-flex"
                disabled={hasDescendantAtDepth2(record)}
                onClick={() => {
                  if (hasDescendantAtDepth2(record)) return;
                  if (onMove) {
                    onMove(record);
                  }
                }}
              >
                {formatMessage({ defaultMessage: 'Di chuyển' })}
              </Dropdown.Item>
              <Dropdown.Item
                className="mb-1 d-flex"
                onClick={() => handleCopy(record)}
              >
                {formatMessage({ defaultMessage: 'Sao chép' })}
              </Dropdown.Item>
              <Dropdown.Item
                className="mb-1 d-flex"
                onClick={() => handleDelete(record)}
              >
                {formatMessage({ defaultMessage: 'Xóa' })}
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        );
      }
    }
  ], [formatMessage, expandedRowKeys, handleExpand, handleStatusChange, handleDelete, handleCopy, onMove, hasDescendantAtDepth2]);

  return (
    <div style={{
      borderLeft: '1px solid #cbced4',
      borderRight: '1px solid #cbced4',
    }}>
      <Table
        className="upbase-table upbase-table--row-border"
        columns={columns}
        data={data}
        rowKey="id"
        expandable={{
          rowExpandable: (record) => {
            return record.children && record.children.length > 0;
          },
          expandIconColumnIndex: -1, // Hide expand icon column
          expandedRowKeys: expandedRowKeys,
          onExpand: (expanded, record) => {
            handleExpand(expanded, record);
          }
        }}
        indentSize={20}
        emptyText={
          <div className="d-flex flex-column align-items-center justify-content-center my-10">
            <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
            <span className="mt-4">
              {formatMessage({ defaultMessage: 'Chưa có dữ liệu' })}
            </span>
          </div>
        }
        tableLayout="auto"
        sticky={{ offsetHeader: 45 }}
        scroll={{ x: 'max-content' }}
      />
    </div>
  );
};

export default CollectionTable;
