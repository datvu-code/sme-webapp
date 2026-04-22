import React, { useState, useMemo, useCallback } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import Table from 'rc-table';
import 'rc-table/assets/index.css';
import { Folder } from '@material-ui/icons';
import TypeBadge from './TypeBadge';

/** Hiển thị tối đa đến depth này (root=0, cấp 1=1, cấp 2=2). */
const MAX_DISPLAY_DEPTH = 2;
/** Chỉ được chọn làm đích move khi depth <= giá trị này (root=0, cấp 1=1). Depth lớn hơn thì disable. */
const MAX_MOVE_TARGET_DEPTH = 1;

const transformCollections = (collections, depth = 0, parentPath = []) => {
  return collections.map(collection => {
    const currentPath = [...parentPath, collection.name];
    const breadcrumb = depth === 0 ? '/' : `/${currentPath.slice(1).join(' / ')}`;
    const hasChildren = collection.children && collection.children.length > 0;

    let transformedChildren = [];
    if (hasChildren && depth < MAX_DISPLAY_DEPTH) {
      transformedChildren = transformCollections(
        collection.children,
        depth + 1,
        currentPath
      );
    } else if (hasChildren && depth >= MAX_DISPLAY_DEPTH) {
      transformedChildren = [];
    }

    return {
      ...collection,
      _depth: depth,
      _breadcrumb: breadcrumb,
      children: transformedChildren,
    };
  });
};

const isDescendant = (collectionId, ancestorId, allCollections) => {
  const findCollection = (id, collections) => {
    for (const item of collections) {
      if (item.id === id) return item;
      if (item.children) {
        const found = findCollection(id, item.children);
        if (found) return found;
      }
    }
    return null;
  };
  
  // Find the collection to check
  const collection = findCollection(collectionId, allCollections);
  if (!collection) return false;
  
  // If collection itself is the ancestor, it's not a descendant
  if (collection.id === ancestorId) return false;
  
  // Traverse up the parent chain to see if ancestorId is in the path
  let current = collection;
  while (current && current.parentId) {
    if (current.parentId === ancestorId) {
      return true; // Found ancestor in parent chain
    }
    current = findCollection(current.parentId, allCollections);
  }
  
  return false;
};

/** Tìm collection theo id trong cây (root + collections có children). Dùng khi user chọn một children. */
const findCollectionInTree = (collections, id) => {
  if (!id) return null;
  for (const item of collections) {
    if (item.id === id) return item;
    if (item.children?.length) {
      const found = findCollectionInTree(item.children, id);
      if (found) return found;
    }
  }
  return null;
};

/** Trả về depth của node có id trong cây raw collections (top-level = 0, con = 1, cháu = 2). Không tìm thấy trả về null. */
const getDepthInTree = (collections, id, depth = 0) => {
  if (!id) return null;
  for (const item of collections) {
    if (item.id === id) return depth;
    if (item.children?.length) {
      const found = getDepthInTree(item.children, id, depth + 1);
      if (found !== null) return found;
    }
  }
  return null;
};

/** Độ sâu tối đa trong cây con của collection (trong cây raw). */
const getMaxDepthInSubtree = (collections, collectionId) => {
  const node = findCollectionInTree(collections, collectionId);
  if (!node) return null;
  let maxD = getDepthInTree(collections, collectionId);
  if (maxD === null) return null;
  for (const child of node.children || []) {
    const d = getMaxDepthInSubtree(collections, child.id);
    if (d !== null && d > maxD) maxD = d;
  }
  return maxD;
};

/** Subtree có node ở depth >= (myDepth + 2) → move sẽ vượt max depth. */
const hasDescendantAtDepth2InTree = (collections, collectionId) => {
  const depth = getDepthInTree(collections, collectionId);
  if (depth === null) return false;
  const maxDepthInSubtree = getMaxDepthInSubtree(collections, collectionId);
  if (maxDepthInSubtree === null) return false;
  return maxDepthInSubtree >= depth + 2;
};

const ModalMoveCollection = ({
  show,
  onHide,
  onConfirm,
  collections = [],
  currentCollectionId,
}) => {
  const { formatMessage } = useIntl();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCollectionId, setSelectedCollectionId] = useState(null);
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);

  // Collection đang move có con (dù chỉ depth 1)
  const currentCollectionHasChildren = useMemo(() => {
    const c = findCollectionInTree(collections, currentCollectionId);
    return !!(c?.children?.length);
  }, [collections, currentCollectionId]);

  // Collection có ít nhất một descendant ở depth 2 → chặn hẳn (move sẽ tạo depth 3)
  const currentCollectionHasDescendantAtDepth2 = useMemo(() => {
    return hasDescendantAtDepth2InTree(collections, currentCollectionId);
  }, [collections, currentCollectionId]);

  // Depth của collection đang move trong cây raw (top-level = 0, con = 1, cháu = 2)
  const currentCollectionDepth = useMemo(() => {
    return getDepthInTree(collections, currentCollectionId);
  }, [collections, currentCollectionId]);

  // Root option
  const rootOption = useMemo(() => ({
    id: 'root',
    name: 'Root collection',
    slug: '',
    _breadcrumb: '/',
    _depth: 0,
    isRoot: true,
    parentId: '1', // parentId = "1" cho root
    type: 'manual',
  }), []);

  // Handle expand/collapse
  const handleExpand = useCallback((expanded, record) => {
    if (expanded) {
      setExpandedRowKeys(prev => [...prev, record.id]);
    } else {
      setExpandedRowKeys(prev => prev.filter(id => id !== record.id));
    }
  }, []);

  const transformedCollections = useMemo(() => {
    return transformCollections(collections, 0, []);
  }, [collections]);

  // Filter collections by search term (recursive filter)
  const filterCollections = useCallback((collections, searchLower) => {
    if (!searchLower) return collections;
    
    return collections
      .map(collection => {
        const nameMatch = collection.name?.toLowerCase().includes(searchLower);
        const slugMatch = collection.slug?.toLowerCase().includes(searchLower);
        const matches = nameMatch || slugMatch;
        
        const filteredChildren = collection.children 
          ? filterCollections(collection.children, searchLower)
          : [];
        
        if (matches || filteredChildren.length > 0) {
          return {
            ...collection,
            children: filteredChildren,
          };
        }
        
        return null;
      })
      .filter(Boolean);
  }, []);

  // Filter collections by search term
  const filteredCollections = useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim();
    
    if (!searchLower) {
      return [rootOption, ...transformedCollections];
    }
    
    const filtered = filterCollections(transformedCollections, searchLower);
    return [rootOption, ...filtered];
  }, [searchTerm, transformedCollections, rootOption, filterCollections]);

  // Filter out current collection and its descendants
  const availableCollections = useMemo(() => {
    return filteredCollections.filter(collection => {
      if (collection.id === currentCollectionId) return false;
      
      if (currentCollectionId && collection.id !== 'root') {
        return !isDescendant(collection.id, currentCollectionId, collections);
      }
      
      return true;
    });
  }, [filteredCollections, currentCollectionId, collections]);

  // Handle row click
  const handleRowClick = useCallback((record) => {
    // Có descendant depth 2 → chặn hẳn
    if (currentCollectionHasDescendantAtDepth2) return;
    // Có con (chỉ depth 1) → chỉ cho đích Root (disable đích depth 1 để không vượt max depth)
    if (currentCollectionHasChildren && (record._depth ?? 0) === 1) return;
    // Collection ở depth 1 không có con → chỉ cho đích Root (disable đích depth 1)
    if (currentCollectionDepth === 1 && (record._depth ?? 0) === 1) return;
    // Chỉ cho chọn đích move khi depth <= MAX_MOVE_TARGET_DEPTH
    if ((record._depth ?? 0) > MAX_MOVE_TARGET_DEPTH) return;
    // Don't allow selecting current collection or its descendants
    if (record.id === currentCollectionId) return;
    if (currentCollectionId && record.id !== 'root') {
      if (isDescendant(record.id, currentCollectionId, collections)) return;
    }
    
    setSelectedCollectionId(record.id);
  }, [currentCollectionId, collections, currentCollectionHasChildren, currentCollectionHasDescendantAtDepth2, currentCollectionDepth]);

  // Handle confirm — tìm trong cây vì user có thể chọn một children (chỉ có trong record.children)
  const handleConfirm = useCallback(() => {
    if (!selectedCollectionId) return;
    
    const selectedCollection = findCollectionInTree(availableCollections, selectedCollectionId);
    if (!selectedCollection) return;
    if ((selectedCollection._depth ?? 0) > MAX_MOVE_TARGET_DEPTH) return;
    if (currentCollectionHasDescendantAtDepth2) return;
    if (currentCollectionHasChildren && (selectedCollection._depth ?? 0) === 1) return;
    if (currentCollectionDepth === 1 && (selectedCollection._depth ?? 0) === 1) return;

    // parentId = "1" for root, otherwise use selected collection's id
    const parentId = selectedCollection.isRoot ? '1' : selectedCollection.id;
    const index = 0;
    
    onConfirm({
      parentId,
      index,
      targetCollection: selectedCollection,
    });
    
    // Reset state
    setSelectedCollectionId(null);
    setSearchTerm('');
  }, [selectedCollectionId, availableCollections, onConfirm, currentCollectionHasChildren, currentCollectionHasDescendantAtDepth2, currentCollectionDepth]);

  // Handle close
  const handleClose = useCallback(() => {
    setSelectedCollectionId(null);
    setSearchTerm('');
    onHide();
  }, [onHide]);

  // Table columns
  const columns = useMemo(() => [
    {
      title: formatMessage({ defaultMessage: 'Tên' }),
      key: 'name',
      width: '50%',
      render: (value, record) => {
        const isRoot = record.isRoot;
        const depth = record._depth || 0;
        const isChild = depth > 0; // Là child của collection khác
        const isSelected = selectedCollectionId === record.id;
        const targetDepth = record._depth ?? 0;
        const isDisabled = currentCollectionHasDescendantAtDepth2 ||
          (currentCollectionHasChildren && targetDepth === 1) ||
          (currentCollectionDepth === 1 && targetDepth === 1) ||
          record.id === currentCollectionId ||
          targetDepth > MAX_MOVE_TARGET_DEPTH ||
          (currentCollectionId && record.id !== 'root' &&
           isDescendant(record.id, currentCollectionId, collections));
        
        // Icon logic:
        // - Root option: luôn có Folder icon (không clickable)
        // - Có children: Folder icon (clickable để expand)
        // - Là child (depth > 0): child-arrow icon
        // - Root level và không có children: không có icon
        
        let iconElement = null;
        const hasChildren = record.children && record.children.length > 0;
        const isExpanded = expandedRowKeys.includes(record.id);
        const canExpand = hasChildren && depth < MAX_DISPLAY_DEPTH;
        
        if (isRoot) {
          iconElement = (
            <Folder 
              style={{ 
                marginRight: 8, 
                fontSize: 18, 
                color: '#666' 
              }} 
            />
          );
        } else if (isChild && !hasChildren) {
          // Child không có children -> hiển thị child-arrow icon
          iconElement = (
            <clr-icon 
              shape="child-arrow" 
              class="child-arrow" 
              role="none"
              style={{ 
                marginRight: 8,
                width: 16,
                height: 16,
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
          );
        } else if (hasChildren) {
          // Có children -> hiển thị Folder icon (clickable để expand)
          iconElement = (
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
          );
        } else if (isChild) {
          // Child nhưng không có children -> hiển thị child-arrow icon (fallback)
          iconElement = (
            <clr-icon 
              shape="child-arrow" 
              class="child-arrow" 
              role="none"
              style={{ 
                marginRight: 8,
                width: 16,
                height: 16,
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
          );
        }
        // else: không có icon (root level và không có children)
        
        return (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              paddingLeft: `${depth * 20 + (isRoot ? 0 : 8)}px`,
              cursor: isDisabled ? 'not-allowed' : 'pointer',
              opacity: isDisabled ? 0.5 : 1,
            }}
            onClick={() => !isDisabled && handleRowClick(record)}
          >
            {iconElement}
            <span
              style={{
                display: 'inline-block',
                padding: '4px 12px',
                borderRadius: '16px',
                backgroundColor: isSelected ? '#E3F2FD' : '#F5F5F5',
                color: isSelected ? '#1976D2' : '#333',
                fontSize: '14px',
                fontWeight: isSelected ? 500 : 400,
              }}
            >
              {isRoot 
                ? formatMessage({ defaultMessage: 'Chuyển ra Danh mục gốc' })
                : formatMessage(
                    { defaultMessage: 'Di chuyển vào {name}' },
                    { name: record.name }
                  )
              }
            </span>
          </div>
        );
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Loại' }),
      key: 'type',
      width: '25%',
      render: (value, record) => {
        if (record.isRoot) {
          return <span style={{ color: '#999' }}>-</span>;
        }
        return <TypeBadge type={record.type} />;
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Slug' }),
      key: 'slug',
      width: '25%',
      render: (value, record) => {
        if (record.isRoot) {
          return <span style={{ color: '#999' }}>-</span>;
        }
        return (
          <span style={{ color: '#666', fontSize: '14px' }}>
            {record.slug || '-'}
          </span>
        );
      }
    }
  ], [formatMessage, selectedCollectionId, currentCollectionId, collections, currentCollectionHasChildren, currentCollectionHasDescendantAtDepth2, currentCollectionDepth, handleRowClick, expandedRowKeys, handleExpand]);

  return (
    <Modal 
      show={show} 
      onHide={handleClose} 
      centered 
      backdrop={true} 
      size="lg"
      dialogClassName="modal-move-collection"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          {formatMessage({ defaultMessage: 'Di chuyển danh mục' })}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="col-12 input-icon mb-4" style={{ height: 'fit-content', paddingLeft: 0, paddingRight: 0, width: '50%' }}>
          <input
            type="text"
            className="form-control"
            placeholder={formatMessage({ defaultMessage: 'Tìm theo tên' })}
            style={{ height: 37 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span><i className="flaticon2-search-1 icon-md ml-4 mr-3"></i></span>
        </div>

        {currentCollectionHasDescendantAtDepth2 && (
          <div
            className="d-flex align-items-center mb-4 rounded"
            role="alert"
            style={{ backgroundColor: '#F5FAFF', color: '#006FEE', padding: '12px 16px' }}
          >
            <span className="mr-2 flex-shrink-0" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
              </svg>
            </span>
            <span>
              {formatMessage({
                defaultMessage:
                  'Collection có cấp con sâu (đến depth 2). Không thể di chuyển vì sẽ vượt quá độ sâu tối đa.',
              })}
            </span>
          </div>
        )}
        {currentCollectionHasChildren && !currentCollectionHasDescendantAtDepth2 && (
          <div
            className="d-flex align-items-center mb-4 rounded"
            role="alert"
            style={{ backgroundColor: '#F5FAFF', color: '#006FEE', padding: '12px 16px' }}
          >
            <span className="mr-2 flex-shrink-0" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
              </svg>
            </span>
            <span>
              {formatMessage({
                defaultMessage:
                  'Danh mục chứa danh mục con chỉ có thể di chuyển vào Danh mục gốc để duy trì giới hạn độ sâu (tối đa 3 cấp).',
              })}
            </span>
          </div>
        )}

        {/* Table */}
        <div style={{ maxHeight: '400px', overflowY: 'auto', borderLeft: '1px solid #cbced4', borderRight: '1px solid #cbced4' }}>
          <Table
            className="upbase-table upbase-table--row-border"
            columns={columns}
            data={availableCollections}
            rowKey="id"
            expandable={{
              rowExpandable: (record) => {
                const hasChildren = record.children && record.children.length > 0;
                const depth = record._depth || 0;
                return hasChildren && depth < MAX_DISPLAY_DEPTH;
              },
              expandIconColumnIndex: -1, // Hide default expand icon (dùng custom trong column)
              expandedRowKeys: expandedRowKeys,
              onExpand: (expanded, record) => {
                handleExpand(expanded, record);
              }
            }}
            indentSize={20}
            onRow={(record) => {
              const targetDepth = record._depth ?? 0;
              const rowDisabled = currentCollectionHasDescendantAtDepth2 ||
                (currentCollectionHasChildren && targetDepth === 1) ||
                (currentCollectionDepth === 1 && targetDepth === 1) ||
                targetDepth > MAX_MOVE_TARGET_DEPTH ||
                record.id === currentCollectionId ||
                (currentCollectionId && record.id !== 'root' &&
                 isDescendant(record.id, currentCollectionId, collections));
              return {
              onClick: () => handleRowClick(record),
              style: {
                cursor: rowDisabled ? 'not-allowed' : 'pointer',
                backgroundColor: selectedCollectionId === record.id ? '#F5F5F5' : 'transparent',
              }
            };
            }}
            emptyText={
              <div className="d-flex flex-column align-items-center justify-content-center my-10">
                <span className="mt-4">
                  {formatMessage({ defaultMessage: 'Không tìm thấy collection' })}
                </span>
              </div>
            }
            tableLayout="auto"
          />
        </div>
      </Modal.Body>

      <Modal.Footer>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleClose}
        >
          {formatMessage({ defaultMessage: 'Hủy' })}
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleConfirm}
          disabled={!selectedCollectionId || currentCollectionHasDescendantAtDepth2}
        >
          {formatMessage({ defaultMessage: 'Xác nhận' })}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default ModalMoveCollection;
