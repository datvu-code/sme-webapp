import React from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import { useHistory } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';

const ProgramButtonGroup = ({
    onSubmit,
    onCancel,
    submitLabel,
    cancelLabel,
    cancelPath,
    validateForm,
    setTouched,
    setShowLeaveAlert,
    disabled = false,
}) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const { addToast } = useToasts();


    const handleCancel = () => {
        if (onCancel) {
            onCancel();
        } else if (cancelPath) {
            history.push(cancelPath);
        }
    };

    const handleClickSubmit = async () => {
        const errors = await validateForm();
        if (Object.keys(errors).length > 0) {
            window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });

            setTouched(
                Object.keys(errors).reduce((acc, key) => {
                    acc[key] = true;
                    return acc;
                }, {}),
                true // shouldValidate
            );

            addToast('Vui lòng nhập đầy đủ các trường thông tin', { appearance: 'error' });
            return;
        }
        setShowLeaveAlert?.(false);
        onSubmit?.();
    };

    return (
        <div className="justify-content-end py-4 pl-4 d-flex" style={{ gap: "10px" }}>
            <button
                type="button"
                onClick={handleCancel}
                className="btn btn-elevate"
                style={{ minWidth: '150px', border: '1px solid #FF5629', color: '#FF5629' }}
            >
                {cancelLabel || formatMessage({ defaultMessage: 'Hủy bỏ' })}
            </button>

            <button
                type="button"
                onClick={handleClickSubmit}
                className="btn btn-primary btn-elevate"
                style={{ minWidth: '150px' }}
                disabled={disabled}
            >
                {submitLabel || formatMessage({ defaultMessage: 'Lưu' })}
            </button>
        </div>
    );
};

export default ProgramButtonGroup;
