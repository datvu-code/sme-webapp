import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import { useFacetContext } from '../../context/FacetContext';
import { TagList } from './Tag';
import Pagination from '../../../../../components/Pagination';
import { useHistory } from 'react-router-dom';

const FacetTable = () => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const {
        data,
        selectedIds,
        isSelectAll,
        handleSelectAll,
        handleSelectItem,
        toggleFacetDisplay,
        currentPage,
        setCurrentPage,
        pageSize,
        setPageSize,
        totalPages,
        totalItems,
        loading
    } = useFacetContext();

    const hasSelection = selectedIds.length > 0;
    const [hoveredRowId, setHoveredRowId] = useState(null);

    return (
        <div>
            <table className="table table-borderless" style={{ marginTop: '16px', borderRadius: '8px', overflow: 'hidden', width: '100%', tableLayout: 'auto' }}>
                <thead style={{
                    background: '#F3F6F9',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    position: 'relative',
                }}>
                    {hasSelection && (
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            zIndex: 100,
                            height: '64px',
                            backgroundColor: '#F2F2F7',
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '20px 12px',
                            borderRadius: '8px 8px 0 0',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                <Checkbox
                                    inputProps={{
                                        'aria-label': 'checkbox',
                                    }}
                                    isSelected={isSelectAll}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                />
                                <span style={{ fontSize: '14px', color: '#072835', fontWeight: 500 }}>
                                    {formatMessage({ defaultMessage: "Đã chọn" })} {selectedIds.length} {formatMessage({ defaultMessage: "bản ghi" })}
                                </span>
                            </div>
                        </div>
                    )}
                    <tr>
                        {/* <th style={{ fontSize: '14px', padding: '20px 12px', height: '64px', width: '50px' }}>
                            {!hasSelection && (
                                <Checkbox
                                    inputProps={{
                                        'aria-label': 'checkbox',
                                    }}
                                    isSelected={isSelectAll}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                />
                            )}
                        </th> */}
                        <th style={{ fontSize: '14px', padding: '20px 12px' }}>
                            {formatMessage({ defaultMessage: 'Tiêu đề' })}
                        </th>
                        <th style={{ fontSize: '14px', padding: '20px 12px' }}>
                            {formatMessage({ defaultMessage: 'Code' })}
                        </th>
                        <th style={{ fontSize: '14px', padding: '20px 12px' }}>
                            {formatMessage({ defaultMessage: 'Value' })}
                        </th>
                        <th style={{ fontSize: '14px', padding: '20px 12px', textAlign: 'center' }}>
                            {formatMessage({ defaultMessage: 'Hiển thị' })}
                        </th>
                        <th style={{ fontSize: '14px', padding: '20px 12px', textAlign: 'center' }}>
                            {formatMessage({ defaultMessage: 'Chỉnh sửa' })}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((item) => {
                        const isSelected = selectedIds.includes(item.id);
                        const isHovered = hoveredRowId === item.id;
                        return (
                            <tr
                                key={item.id}
                                style={{
                                    borderBottom: '1px solid #E4E6EF',
                                    backgroundColor: isHovered ? '#F9FAFB' : 'transparent',
                                    transition: 'background-color 0.2s ease'
                                }}
                                onMouseEnter={() => setHoveredRowId(item.id)}
                                onMouseLeave={() => setHoveredRowId(null)}
                            >
                                {/* <td style={{ padding: '20px 12px' }}>
                                    <Checkbox
                                        inputProps={{
                                            'aria-label': 'checkbox',
                                        }}
                                        isSelected={isSelected}
                                        onChange={(e) => handleSelectItem(item.id, e.target.checked)}
                                    />
                                </td> */}
                                <td
                                    title={item.name}
                                    style={{
                                        padding: '20px 12px',
                                        fontSize: '14px',
                                        color: '#072835',
                                        width: '20%',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        maxWidth: 0
                                    }}
                                >
                                    {item.name}
                                </td>
                                <td
                                    title={item.code}
                                    style={{
                                        padding: '20px 12px',
                                        fontSize: '14px',
                                        color: '#072835',
                                        width: '20%',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        maxWidth: 0
                                    }}
                                >
                                    {item.code}
                                </td>
                                <td style={{ padding: '20px 12px', width: '40%', textAlign: 'center' }}>
                                    <TagList values={item.values} itemId={item.id} />
                                </td>
                                <td style={{ padding: '20px 12px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <span className="switch switch-sm">
                                            <label>
                                                <input
                                                    type="checkbox"
                                                    checked={!item.isPrivate}
                                                    onChange={() => toggleFacetDisplay(item.id)}
                                                />
                                                <span></span>
                                            </label>
                                        </span>
                                    </div>
                                </td>
                                <td style={{ padding: '20px 12px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <button
                                            style={{
                                                background: '#F2F2F7',
                                                borderRadius: '100%',
                                                padding: '8px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                            onClick={() => history.push(`/website/edit-facet/${item.id}`)}
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                fill="#8E8E93"
                                                className="bi bi-pencil-square"
                                                viewBox="0 0 16 16"
                                            >
                                                <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                                                <path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5v11z" />
                                            </svg>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            <Pagination
                page={currentPage}
                totalPage={totalPages}
                limit={pageSize}
                totalRecord={totalItems}
                count={data.length}
                basePath="/website/facets"
                loading={loading}
                options={[
                    { label: 25, value: 25 },
                    { label: 50, value: 50 },
                    { label: 100, value: 100 }
                ]}
            />
        </div>
    );
};

export default FacetTable;
