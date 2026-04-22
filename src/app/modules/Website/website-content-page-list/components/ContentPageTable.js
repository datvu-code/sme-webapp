import React from 'react';
import { useIntl } from 'react-intl';
import { Button } from 'react-bootstrap';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import { useContentPageContext } from '../../context/ContentPageContext';
import StatusTag from './StatusTag';
import ModalConfirm from '../../../Report/report-managment/dialogs/ModalConfirm';
import Pagination from '../../../../../components/Pagination';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';

const ContentPageTable = () => {
    const { formatMessage } = useIntl();
    const {
        filteredData,
        selectedIds,
        isSelectAll,
        hasSelection,
        isEmpty,
        totalPage,
        hoveredRowId,
        showDeleteModal,
        handleSelectAll,
        handleSelectItem,
        updateItemDisplay,
        updateItemActive,
        bulkUpdateStatus,
        handleDeleteClick,
        handleConfirmDelete,
        handleRowDoubleClick,
        setHoveredRowId,
        setShowDeleteModal,
        loading,
        totalItems,
        page,
        limit
    } = useContentPageContext();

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
                                    {formatMessage({ defaultMessage: "Đã chọn" })} {selectedIds.length} {formatMessage({ defaultMessage: "trang" })}
                                </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Button
                                    variant="light"
                                    size="sm"
                                    onClick={() => bulkUpdateStatus('visible')}
                                    style={{
                                        backgroundColor: '#E5E5EA',
                                        border: 'none',
                                        color: '#072835',
                                        borderRadius: '6px',
                                        padding: '8px 16px',
                                        fontSize: '14px',
                                        fontWeight: 500
                                    }}
                                >
                                    {formatMessage({ defaultMessage: "Hiển thị" })}
                                </Button>
                                <Button
                                    variant="light"
                                    size="sm"
                                    onClick={() => bulkUpdateStatus('hidden')}
                                    style={{
                                        backgroundColor: '#E5E5EA',
                                        border: 'none',
                                        color: '#072835',
                                        borderRadius: '6px',
                                        padding: '8px 16px',
                                        fontSize: '14px',
                                        fontWeight: 500
                                    }}
                                >
                                    {formatMessage({ defaultMessage: "Ẩn" })}
                                </Button>
                                <Button
                                    variant="light"
                                    size="sm"
                                    onClick={handleDeleteClick}
                                    style={{
                                        backgroundColor: '#FFE5E5',
                                        border: 'none',
                                        color: '#DC3545',
                                        borderRadius: '6px',
                                        padding: '8px 8px',
                                        height: 'full',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <div style={{ width: '100%', height: '100%' }}>
                                        <i className="fas fa-trash" style={{ fontSize: '14px', color: '#DC3545', width: '100%' }} />
                                    </div>
                                </Button>
                            </div>
                        </div>
                    )}
                    <tr>
                        <th style={{ fontSize: '14px', padding: '20px 12px', height: '64px', width: '5%' }}>
                            {!hasSelection && (
                                <Checkbox
                                    inputProps={{
                                        'aria-label': 'checkbox',
                                    }}
                                    isSelected={isSelectAll}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                />
                            )}
                        </th>
                        <th style={{ fontSize: '14px', padding: '20px 12px', width: '50%' }}>
                            {formatMessage({ defaultMessage: 'Tiêu đề' })}
                        </th>
                        <th style={{ fontSize: '14px', padding: '20px 12px', width: '15%' }}>
                            {formatMessage({ defaultMessage: 'Ngày cập nhật' })}
                        </th>
                        <th style={{ fontSize: '14px', padding: '20px 12px', textAlign: 'center', width: '15%' }}>
                            {formatMessage({ defaultMessage: 'Trạng thái' })}
                        </th>
                        <th style={{ fontSize: '14px', padding: '20px 12px', textAlign: 'center', width: '15%' }}>
                            {formatMessage({ defaultMessage: 'Hiển thị' })}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {isEmpty ? (
                        <tr>
                            <td colSpan={5} style={{ padding: '60px 20px', textAlign: 'center' }}>
                                <div className="d-flex flex-column align-items-center justify-content-center">
                                    <img
                                        src={toAbsoluteUrl("/media/empty_static_page_list.png")}
                                        alt="empty"
                                        style={{ width: 'auto', height: 'auto', maxWidth: '200px', marginBottom: '24px' }}
                                    />
                                    <span style={{ fontSize: '16px', color: '#8E8E93', textAlign: 'center' }}>
                                        {formatMessage({ defaultMessage: 'Không có dữ liệu' })}
                                    </span>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        filteredData.map((item) => {
                            const isSelected = selectedIds.includes(item.id);
                            const isHovered = hoveredRowId === item.id;
                            return (
                                <tr
                                    key={item.id}
                                    style={{
                                        borderBottom: '1px solid #E4E6EF',
                                        backgroundColor: isHovered ? '#F9FAFB' : 'transparent',
                                        transition: 'background-color 0.2s ease',
                                        cursor: 'pointer'
                                    }}
                                    onMouseEnter={() => setHoveredRowId(item.id)}
                                    onMouseLeave={() => setHoveredRowId(null)}
                                    onClick={(e) => {
                                        if (e.target.type !== 'checkbox' && !e.target.closest('.switch') && !e.target.closest('input[type="checkbox"]')) {
                                            handleRowDoubleClick(item.id);
                                        }
                                    }}
                                >
                                    <td style={{ padding: '20px 12px', width: '5%' }} onClick={(e) => e.stopPropagation()}>
                                        <Checkbox
                                            inputProps={{
                                                'aria-label': 'checkbox',
                                            }}
                                            isSelected={isSelected}
                                            onChange={(e) => handleSelectItem(item.id, e.target.checked)}
                                        />
                                    </td>
                                    <td style={{ padding: '20px 12px', fontSize: '14px', color: '#072835', width: '50%' }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#072835', marginBottom: '4px' }}>
                                                {item.content?.title || item.name || ''}
                                            </div>
                                            <div style={{ fontSize: '14px', color: '#8E8E93' }}>
                                                {item.content?.htmlBody
                                                    ? (() => {
                                                        const textContent = item.content.htmlBody.replace(/<[^>]*>/g, '');
                                                        return textContent.length > 80
                                                            ? textContent.substring(0, 80) + '...'
                                                            : textContent;
                                                    })()
                                                    : ''}
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px 12px', fontSize: '14px', color: '#072835', width: '15%' }}>
                                        {item.updatedAt
                                            ? new Date(item.updatedAt).toLocaleDateString('vi-VN', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric'
                                            })
                                            : ''}
                                    </td>
                                    <td style={{ padding: '20px 12px', textAlign: 'center', width: '15%' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <StatusTag status={item.isActive ? 'visible' : 'hidden'} />
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px 12px', textAlign: 'center', width: '15%' }} onClick={(e) => e.stopPropagation()}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <span className="switch switch-sm">
                                                <label>
                                                    <input
                                                        type="checkbox"
                                                        checked={item.isActive || false}
                                                        onChange={(e) => updateItemActive(item.id, e.target.checked)}
                                                    />
                                                    <span></span>
                                                </label>
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })
                    )}
                </tbody>
            </table>

            {!isEmpty && (
                <Pagination
                    page={page}
                    totalPage={totalPage}
                    loading={loading}
                    limit={limit}
                    totalRecord={totalItems}
                    count={filteredData.length}
                    basePath="/website/content-page"
                    emptyTitle={formatMessage({ defaultMessage: 'Danh sách trang tĩnh trống.' })}
                    isShowEmpty={true}
                />
            )}

            <ModalConfirm
                show={showDeleteModal}
                onHide={() => setShowDeleteModal(false)}
                onConfirm={handleConfirmDelete}
                title={formatMessage(
                    { defaultMessage: 'Bạn có chắc chắn muốn xóa {count} trang tĩnh đã chọn không?' },
                    { count: selectedIds.length }
                )}
            />
        </div>
    );
};

export default ContentPageTable;
