import React, { useState, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { Dropdown } from 'react-bootstrap';
import ReactDOM from 'react-dom';
import { useHistory, useLocation } from 'react-router-dom';
import queryString from 'querystring';
import Pagination from '../../../../components/Pagination';
import CreateFacetValueModal from './CreateFacetValueModal';

const FacetValueList = ({
    values = [],
    totalItems = 0,
    currentPage: initialCurrentPage = 1,
    pageSize: initialPageSize = 25,
    isEdit = false,
    facetId = null,
    onAddValue,
    onUpdateValue,
    onDeleteValue,
    onEditValue
}) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    const [searchValue, setSearchValue] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingValue, setEditingValue] = useState(null);

    const currentPage = useMemo(() => {
        if (params.page) {
            const page = Number(params.page);
            if (!Number.isNaN(page) && page > 0) {
                return page;
            }
        }
        return initialCurrentPage;
    }, [params.page, initialCurrentPage]);

    const pageSize = useMemo(() => {
        if (params.limit) {
            const size = Number(params.limit);
            if (!Number.isNaN(size) && size > 0) {
                return size;
            }
        }
        return initialPageSize;
    }, [params.limit, initialPageSize]);

    const filteredValues = useMemo(() => {
        if (!searchValue.trim()) {
            return values;
        }
        return values.filter(value =>
            (value.name || '').toLowerCase().includes(searchValue.toLowerCase()) ||
            (value.code || '').toLowerCase().includes(searchValue.toLowerCase())
        );
    }, [values, searchValue]);

    const totalPages = Math.ceil(totalItems / pageSize);

    return (
        <div style={{ marginTop: '24px', padding: '24px', background: '#fff', border: '1px solid #E4E6EF', borderRadius: 8 }}>
            <h3 className="mb-3" style={{ fontWeight: 'bold', fontSize: '16px' }}>
                {formatMessage({ defaultMessage: 'Facet value' })}
            </h3>

            <div className="d-flex justify-content-between align-items-center mb-3">
                <div style={{ position: 'relative', flex: 1, maxWidth: '300px' }}>
                    <input
                        type="text"
                        className="form-control"
                        placeholder={formatMessage({ defaultMessage: 'Lọc theo tên' })}
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        style={{
                            paddingLeft: '40px',
                            background: '#fff',
                            border: '1px solid #E0E0E0',
                            borderRadius: 8
                        }}
                    />
                    <i
                        className="fas fa-search"
                        style={{
                            position: 'absolute',
                            left: '12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#8E8E93',
                            fontSize: '14px'
                        }}
                    />
                </div>
                {onAddValue && (
                    <button
                        type="button"
                        className="btn"
                        onClick={() => {
                            setEditingValue(null);
                            setShowModal(true);
                        }}
                        style={{
                            background: '#FF6B35',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '8px 16px',
                            fontWeight: 500
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Tạo Facet Value' })}
                    </button>
                )}
            </div>

            <div style={{ overflowX: 'auto', marginTop: '20px', border: '1px solid #E4E6EF', borderRadius: '8px' }} >
                <table className="table table-borderless" style={{ marginBottom: 0, borderRadius: '8px', overflow: 'hidden', width: '100%', border: '1px solid #E4E6EF' }}>
                    <thead style={{
                        background: '#F3F6F9',
                        fontWeight: 'bold',
                        fontSize: '14px'
                    }}>
                        <tr>
                            <th style={{ padding: '20px 12px', fontSize: '14px', color: '#072835' }}>
                                {formatMessage({ defaultMessage: 'Tên' })}
                            </th>
                            <th style={{ padding: '20px 12px', fontSize: '14px', color: '#072835' }}>
                                {formatMessage({ defaultMessage: 'Code' })}
                            </th>
                            <th style={{ padding: '20px 12px', width: '50px', textAlign: 'center' }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredValues.length === 0 ? (
                            <tr>
                                <td colSpan="3" style={{ padding: '40px', textAlign: 'center', color: '#8E8E93' }}>
                                    {formatMessage({ defaultMessage: 'Không có dữ liệu' })}
                                </td>
                            </tr>
                        ) : (
                            filteredValues.map((value, index) => (
                                <tr
                                    key={value.id || `temp-${index}`}
                                    style={{
                                        borderTop: index === 0 ? '1px solid #E4E6EF' : 'none',
                                        backgroundColor: 'transparent',
                                        transition: 'background-color 0.2s ease'
                                    }}
                                >
                                    <td style={{ padding: '20px 12px', fontSize: '14px', color: '#072835' }}>
                                        {!isEdit && onUpdateValue ? (
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={value.name || ''}
                                                onChange={(e) => onUpdateValue(index, 'name', e.target.value)}
                                                placeholder={formatMessage({ defaultMessage: 'Tên' })}
                                                maxLength={30}
                                                style={{
                                                    background: '#fff',
                                                    border: '1px solid #E0E0E0',
                                                    borderRadius: 8,
                                                    padding: '8px 12px'
                                                }}
                                            />
                                        ) : (
                                            value.name || '-'
                                        )}
                                    </td>
                                    <td style={{ padding: '20px 12px', fontSize: '14px', color: '#072835' }}>
                                        {!isEdit && onUpdateValue ? (
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={value.code || ''}
                                                onChange={(e) => onUpdateValue(index, 'code', e.target.value)}
                                                placeholder={formatMessage({ defaultMessage: 'Code' })}
                                                maxLength={100}
                                                style={{
                                                    background: '#fff',
                                                    border: '1px solid #E0E0E0',
                                                    borderRadius: 8,
                                                    padding: '8px 12px'
                                                }}
                                            />
                                        ) : (
                                            value.code || '-'
                                        )}
                                    </td>
                                    <td style={{ padding: '20px 12px', textAlign: 'center' }}>
                                        <Dropdown drop="down">
                                            <Dropdown.Toggle
                                                variant="link"
                                                style={{
                                                    background: 'transparent',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    padding: '4px 8px',
                                                    textDecoration: 'none',
                                                    boxShadow: 'none'
                                                }}
                                                className="dropdown-toggle-no-arrow"
                                            >
                                                <i className="fas fa-ellipsis-v" style={{ color: '#8E8E93', fontSize: '16px' }}></i>
                                            </Dropdown.Toggle>
                                            <PortalDropdownMenu>
                                                {onEditValue && (
                                                    <Dropdown.Item
                                                        onClick={() => {
                                                            setEditingValue(value);
                                                            setShowModal(true);
                                                        }}
                                                        className="mb-1 d-flex"
                                                    >
                                                        {formatMessage({ defaultMessage: 'Chỉnh sửa' })}
                                                    </Dropdown.Item>
                                                )}
                                                {onDeleteValue && (
                                                    <Dropdown.Item
                                                        onClick={() => onDeleteValue(value, index)}
                                                        className="mb-1 d-flex text-danger"
                                                    >
                                                        {formatMessage({ defaultMessage: 'Xóa' })}
                                                    </Dropdown.Item>
                                                )}
                                            </PortalDropdownMenu>
                                        </Dropdown>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {totalItems > 0 && (
                <Pagination
                    page={currentPage}
                    totalPage={totalPages}
                    limit={pageSize}
                    totalRecord={totalItems}
                    count={filteredValues.length}
                    basePath={location.pathname}
                    loading={false}
                    options={[
                        { label: 25, value: 25 },
                        { label: 50, value: 50 },
                        { label: 100, value: 100 }
                    ]}
                />
            )}

            {onAddValue && (
                <CreateFacetValueModal
                    show={showModal}
                    onHide={() => {
                        setShowModal(false);
                        setEditingValue(null);
                    }}
                    onSubmit={async (values) => {
                        try {
                            if (editingValue) {
                                if (onEditValue) {
                                    await onEditValue(values, editingValue);
                                }
                            } else {
                                if (onAddValue) {
                                    await onAddValue(values);
                                }
                            }
                            setShowModal(false);
                            setEditingValue(null);
                        } catch (error) {
                            console.error('Error in onSubmit:', error);
                        }
                    }}
                    initialData={editingValue}
                    isEdit={!!editingValue}
                    facetId={facetId}
                />
            )}
        </div>
    );
};

const PortalDropdownMenu = ({ children, ...props }) => {
    return ReactDOM.createPortal(
        <Dropdown.Menu {...props} style={{ zIndex: 1050, ...(props.style || {}) }}>
            {children}
        </Dropdown.Menu>,
        document.body
    );
};

export default FacetValueList;
