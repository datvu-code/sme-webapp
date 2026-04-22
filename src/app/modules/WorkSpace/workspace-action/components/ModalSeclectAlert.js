import { useLazyQuery } from '@apollo/client';
import React, { useEffect, useMemo, useState } from 'react'
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { LoadingDialog } from '../../../../../_metronic/_partials/controls';
import query_opGetAlertsByGroup from '../../../../../graphql/query_opGetAlertsByGroup';

const ModalSeclectAlert = ({ show, onHide, onConfirm, activeTab = "error", existingSelectedMessages = [] }) => {
    const { formatMessage } = useIntl();
    const [selectedMessages, setSelectedMessages] = useState([]); // Array of message_error strings

    const [getDataAlert, { data, loading, error }] = useLazyQuery(query_opGetAlertsByGroup, {
        fetchPolicy: "network-only", // Chỉ fetch từ network khi mở modal, không dùng cache
    });

    useEffect(() => {
        if (show) {
            // Reset selected messages và fetch data khi modal mở
            setSelectedMessages([]);
            getDataAlert();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show]);

    // Filter và group alerts theo activeTab và object_type
    const groupedAlerts = useMemo(() => {
        if (!data?.opGetAlertsByGroup || !Array.isArray(data.opGetAlertsByGroup)) {
            return [];
        }

        const alertsByGroup = data.opGetAlertsByGroup;

        // Map activeTab sang type trong API
        // "error" -> "Lỗi", "warning" -> "Cảnh báo"
        const targetType = activeTab;

        // Filter theo type
        const filteredGroup = alertsByGroup.find((group) => {
            const groupType = group?.type || '';
            return groupType === targetType;
        });

        if (!filteredGroup || !Array.isArray(filteredGroup.alertsByGroupByObjectType)) {
            return [];
        }

        // Transform alertsByGroupByObjectType thành format hiển thị
        const groups = filteredGroup.alertsByGroupByObjectType
            .filter((group) => group?.object_type && Array.isArray(group?.alerts)) // Chỉ lấy groups hợp lệ
            .map((group) => {
                const objectType = group.object_type;
                const label = group?.label || '';
                const alerts = group.alerts || [];

                // Lấy message_error từ mỗi alert và loại bỏ duplicate
                const messagesSet = new Set();
                alerts.forEach((alert) => {
                    const messageError = alert?.message_error;
                    if (messageError) {
                        messagesSet.add(messageError);
                    }
                });

                // Loại bỏ các message đã được chọn (existingSelectedMessages)
                const availableMessages = Array.from(messagesSet)
                    .filter((msg) => !existingSelectedMessages.includes(msg))
                    .sort(); // Sort messages alphabetically

                return {
                    objectType: objectType,
                    displayName: label,
                    messages: availableMessages
                };
            })
            .filter((group) => group.messages.length > 0); // Chỉ giữ groups có messages

        // Sort theo tên hiển thị
        return groups.sort((a, b) =>
            a.displayName.localeCompare(b.displayName)
        );
    }, [data, activeTab, existingSelectedMessages]);

    const handleToggleMessage = (messageError) => {
        setSelectedMessages((prev) => {
            if (prev.includes(messageError)) {
                return prev.filter((m) => m !== messageError);
            } else {
                return [...prev, messageError];
            }
        });
    };

    const handleConfirm = () => {
        if (selectedMessages.length === 0) {
            alert(formatMessage({ defaultMessage: "Vui lòng chọn ít nhất một alert" }));
            return;
        }
        onConfirm(selectedMessages);
        setSelectedMessages([]);
        onHide();
    };

    const handleClose = () => {
        setSelectedMessages([]);
        onHide();
    };

    const renderMessageItem = (messageError) => {
        const isSelected = selectedMessages.includes(messageError);
        return (
            <div
                key={messageError}
                onClick={() => handleToggleMessage(messageError)}
                style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "8px 16px",
                    cursor: "pointer",
                    transition: "background-color 0.15s ease",
                    backgroundColor: isSelected ? "#e6f7ff" : "transparent",
                    borderRadius: "4px",
                    border: "1px solid #E1E3E5"
                }}
                onMouseEnter={(e) => {
                    if (!isSelected) {
                        e.currentTarget.style.backgroundColor = "#f7f7f7";
                        e.currentTarget.style.borderColor = "#1890FF";
                    }
                }}
                onMouseLeave={(e) => {
                    if (!isSelected) {
                        e.currentTarget.style.backgroundColor = "transparent";
                        e.currentTarget.style.borderColor = "#E1E3E5";
                    }
                }}
            >
                <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleToggleMessage(messageError)}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                        cursor: "pointer",
                        marginRight: "12px",
                        width: "16px",
                        height: "16px",
                    }}
                />
                <span
                    style={{
                        fontSize: "14px",
                        color: "#1F1F1F",
                        fontWeight: isSelected ? 500 : 400,
                    }}
                >
                    {messageError}
                </span>
            </div>
        );
    };

    const renderGroup = (group) => {
        return (
            <div key={group.objectType} style={{ marginBottom: "20px" }}>
                <div
                    style={{
                        fontWeight: "bold",
                        color: "#333",
                        marginBottom: "8px",
                        fontSize: "14px",
                        borderBottom: "1px solid #E1E3E5",
                        paddingBottom: "8px",
                    }}
                >
                    {group.displayName}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", paddingLeft: "8px" }}>
                    {group.messages.map((messageError) => renderMessageItem(messageError))}
                </div>
            </div>
        );
    };

    return (
        <Modal show={show} onHide={handleClose} aria-labelledby="modal-select-alert" centered size="lg">
            <Modal.Header closeButton>
                <Modal.Title>{activeTab == "error" ? formatMessage({ defaultMessage: "Chọn Lỗi" }) : formatMessage({ defaultMessage: "Chọn Cảnh báo" })}</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{ maxHeight: "60vh", overflowY: "auto" }}>
                <LoadingDialog isLoading={loading} />
                {loading ? (
                    <div className="text-center py-4">{formatMessage({ defaultMessage: "Đang tải..." })}</div>
                ) : error ? (
                    <div className="text-center py-4 text-danger">{formatMessage({ defaultMessage: "Có lỗi xảy ra" })}</div>
                ) : groupedAlerts.length === 0 ? (
                    <div className="text-center py-4">{formatMessage({ defaultMessage: "Không có alert nào" })}</div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
                        {groupedAlerts.map((group) => renderGroup(group))}
                    </div>
                )}
            </Modal.Body>
            <Modal.Footer>
                <button className="btn btn-secondary" onClick={handleClose}>
                    {formatMessage({ defaultMessage: "Hủy" })}
                </button>
                <button className="btn btn-primary" onClick={handleConfirm} disabled={selectedMessages.length === 0}>
                    {formatMessage({ defaultMessage: "Thêm" })} ({selectedMessages.length})
                </button>
            </Modal.Footer>
        </Modal>
    )
}

export default ModalSeclectAlert