import React, { memo, useRef, useState, useEffect } from 'react';
import { Button, ButtonToolbar, Overlay, Popover } from 'react-bootstrap';
import { useIntl } from 'react-intl';

const EditWorkspaceName = ({ children, value, onConfirm, placeholder }) => {
    const { formatMessage } = useIntl();
    const [show, setShow] = useState(false);
    const [inputValue, setInputValue] = useState(value || '');
    const [error, setError] = useState(null);
    const target = useRef(null);
    const inputRef = useRef(null);
    const scrollPositionRef = useRef(0);

    const handleOpen = () => {
        // Lưu vị trí scroll hiện tại
        scrollPositionRef.current = window.pageYOffset || document.documentElement.scrollTop;

        setInputValue(value || '');
        setError(null);
        setShow(true);
    };

    const handleClose = () => {
        setInputValue(value || '');
        setError(null);
        setShow(false);
    };

    const handleConfirm = () => {
        const trimmedValue = inputValue?.trim();

        // Validation
        if (!trimmedValue) {
            setError(formatMessage({ defaultMessage: 'Tên workspace không được để trống' }));
            return;
        }

        if (trimmedValue.length > 255) {
            setError(formatMessage({ defaultMessage: 'Tên workspace không được vượt quá 255 ký tự' }));
            return;
        }

        if (trimmedValue == value) {
            handleClose();
            return;
        }

        // Call onConfirm callback
        if (onConfirm) {
            onConfirm(trimmedValue);
        }
        handleClose();
    };

    const handleKeyPress = (e) => {
        if (e.key == 'Enter') {
            handleConfirm();
        } else if (e.key == 'Escape') {
            handleClose();
        }
    };

    // Effect để focus input sau khi Popover đã render, và khôi phục scroll
    useEffect(() => {
        if (show && inputRef.current) {
            // Sử dụng setTimeout để đảm bảo Popover đã render hoàn toàn
            setTimeout(() => {
                if (inputRef.current) {
                    // Focus input với preventScroll
                    inputRef.current.focus({ preventScroll: true });

                    // Khôi phục vị trí scroll
                    window.scrollTo(0, scrollPositionRef.current);
                }
            }, 0);
        }
    }, [show]);

    return (
        <div className="d-inline-flex align-items-center ml-2">
            <ButtonToolbar>
                <div
                    className="cursor-pointer d-inline-flex align-items-center"
                    onClick={handleOpen}
                    ref={target}
                    style={{ cursor: "pointer" }}
                >
                    {children}
                </div>

                <Overlay
                    rootClose
                    onHide={handleClose}
                    show={show}
                    target={target.current}
                    placement="right"
                    container={document.body}
                >
                    <Popover
                        id="edit-workspace-name-popover"
                        style={{
                            maxWidth: 320,
                            width: "100%",
                        }}
                    >
                        <Popover.Title className="p-3" as="h6">
                            {formatMessage({ defaultMessage: "Chỉnh sửa tên workspace" })}
                        </Popover.Title>
                        <Popover.Content>
                            <div
                                className="d-flex justify-content-between align-items-center"
                                style={{ minWidth: 240 }}
                            >
                                <input
                                    ref={inputRef}
                                    type="text"
                                    className={`form-control mr-2 ${error ? "border border-danger" : ""}`}
                                    style={{ height: 30 }}
                                    placeholder={placeholder || formatMessage({ defaultMessage: "Nhập tên workspace" })}
                                    value={inputValue}
                                    onChange={(e) => {
                                        setInputValue(e.target.value);
                                        setError(null);
                                    }}
                                    onKeyDown={handleKeyPress}
                                />
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={handleConfirm}
                                    disabled={!inputValue?.trim() || inputValue?.trim() == value}
                                    className="mr-2 d-flex justify-content-center align-items-center"
                                >
                                    <i className="fas fa-check p-0 icon-nm" />
                                </Button>
                                <Button
                                    variant="secondary"
                                    onClick={handleClose}
                                    size="sm"
                                    className="d-flex justify-content-center align-items-center"
                                >
                                    <i className="fas fa-times p-0 icon-nm" />
                                </Button>
                            </div>
                            {error && (
                                <span className="text-danger mt-2 d-block" style={{ fontSize: 12 }}>
                                    {error}
                                </span>
                            )}
                        </Popover.Content>
                    </Popover>
                </Overlay>
            </ButtonToolbar>
        </div>
    );
};

export default memo(EditWorkspaceName);