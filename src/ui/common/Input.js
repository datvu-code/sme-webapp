import React, { useMemo, useState, useCallback } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import NumberFormat from 'react-number-format';
import { useIntl } from "react-intl";

export function Input({
    value = '',
    onChange,
    onBlur,
    onFocus,
    label,
    isFilterWithSelect = false,
    labelPosition = 'outside',
    leftIcon,
    rightIcon,
    size = 'default',
    style,
    disabled = false,
    hideText,
    type = "text",
    required = false,
    loading = false,
    addOnRight = "",
    tooltip = "",
    countChar = false,
    maxChar,
    decimalScale = 0,
    placeholder = "",
    onChangeValue,
    onFocusChangeValue,
    onBlurChange,
    allowNegative = false,
    thousandSeparator = true,
    error,
    touched,
    className = '',
    ...props
}) {
    const { formatMessage } = useIntl();
    const [isFocused, setIsFocused] = useState(false);

    const renderTooltip = useCallback(() => {
        if (!tooltip) return null;

        return (
            <OverlayTrigger
                placement="top"
                overlay={<Tooltip id="input-tooltip">{tooltip}</Tooltip>}
            >
                <span className="tw-cursor-pointer tw-inline-flex tw-items-center">
                    <InfoIcon />
                </span>
            </OverlayTrigger>
        );
    }, [tooltip]);

    const placeholders = useMemo(() => {
        if (hideText) return { placeholder: hideText };
        if (placeholder) return { placeholder };
        if (!label || typeof label !== 'string') return {};

        const lowerLabel = label.toLowerCase();
        const isInputType = ['number', 'text', 'password'].includes(type);
        const prefix = isInputType
            ? formatMessage({ defaultMessage: 'Nhập' })
            : formatMessage({ defaultMessage: 'Chọn' });

        return {
            placeholder: isInputType && lowerLabel.startsWith(formatMessage({ defaultMessage: 'nhập' }))
                ? label
                : `${prefix} ${lowerLabel}`
        };
    }, [hideText, placeholder, label, type, formatMessage]);

    const inputClasses = useMemo(() => {
        const hasAddon = !!addOnRight;
        let classes = getInputBaseClasses(hasAddon) + ' ' + getSizeClasses(size);

        if (disabled) {
            classes += ' tw-text-text-disabled tw-bg-bg-disabled tw-cursor-not-allowed';
        }

        if (touched && error) {
            classes += ' tw-border-error';
        } else if (isFocused && !disabled) {
            classes += ' tw-border-primary';
        }
        if (isFilterWithSelect) {
            classes += ' tw-rounded-l-none';
        }

        classes += ' tw-transition-[border-color] tw-duration-input tw-ease-input';

        return classes;
    }, [size, disabled, touched, error, isFocused, addOnRight, isFilterWithSelect]);

    const handleNumberChange = useCallback((e) => {
        const cleanValue = e.target.value.replaceAll(',', '');
        if (onFocusChangeValue) {
            onFocusChangeValue(cleanValue);
        }
        if (onChange) {
            onChange({ target: { value: cleanValue } });
        }
    }, [onChange, onFocusChangeValue]);

    const handleNumberBlur = useCallback((e) => {
        setIsFocused(false);
        if (onBlur) {
            onBlur(e);
        }
        if (onBlurChange) {
            onBlurChange(e.target.value);
        }
    }, [onBlur, onBlurChange]);

    const handleNumberFocus = useCallback(() => {
        setIsFocused(true);
        if (onFocus) {
            onFocus();
        }
    }, [onFocus]);

    const handleNumberValueChange = useCallback((value) => {
        if (onChangeValue) {
            onChangeValue(value.value);
        }
        if (onChange) {
            onChange({ target: { value: value.floatValue || '' } });
        }
    }, [onChange, onChangeValue]);

    const handleInputBlur = useCallback((e) => {
        setIsFocused(false);
        if (onBlur) {
            onBlur(e);
        }
        if (onBlurChange) {
            onBlurChange(e.target.value);
        }
    }, [onBlur, onBlurChange]);

    const handleInputFocus = useCallback(() => {
        setIsFocused(true);
        if (onFocus) {
            onFocus();
        }
    }, [onFocus]);

    const handleInputChange = useCallback((e) => {
        if (onChange) {
            onChange(e);
        }
        if (onChangeValue) {
            onChangeValue(e.target.value);
        }
    }, [onChange, onChangeValue]);

    const displayValue = type === 'number'
        ? (typeof value === 'number' || typeof value === 'string' ? value : '')
        : value;

    const isLabelInside = labelPosition === 'inside';

    const inputConfig = useMemo(() => {
        const placeholderText = placeholders.placeholder || '';

        let paddingLeft = '12px'; // Default padding when no leftIcon and no label inside
        if (isLabelInside && label) {
            const labelText = label + (required ? ' *' : '');
            const labelWidth = labelText.length * 8 + 8;
            if (leftIcon) {
                const leftIconPosition = 8 + labelWidth + 8;
                paddingLeft = `${leftIconPosition + 16 + 8}px`;
            } else {
                paddingLeft = `${8 + labelWidth + 10}px`;
            }
        } else if (leftIcon) {
            paddingLeft = '40px';
        }

        const paddingRight = rightIcon ? '40px' : '12px'; // Default padding-right when no rightIcon

        return { placeholder: placeholderText, paddingLeft, paddingRight };
    }, [isLabelInside, label, required, leftIcon, rightIcon, placeholders.placeholder]);

    const fieldClasses = touched && error ? "tw-border-error" : "";
    const resolvedInputStyle = useMemo(() => ({
        ...style,
        paddingTop: '8px',
        paddingBottom: '8px',
        paddingLeft: style?.paddingLeft ?? inputConfig.paddingLeft,
        paddingRight: style?.paddingRight ?? inputConfig.paddingRight,
    }), [style, inputConfig.paddingLeft, inputConfig.paddingRight]);

    return (
        <>
            {label && !isLabelInside && (
                <label className={getLabelClasses()}>
                    {label}
                    {required && <span className="tw-text-error tw-mx-1"> *</span>}
                    {renderTooltip()}
                </label>
            )}
            <div className={className ? `tw-w-full ${className}` : 'tw-w-full'}>
                <div className="input-group tw-relative tw-w-full tw-flex tw-flex-nowrap tw-items-stretch" style={{ flexWrap: 'nowrap' }}>
                    <div className={`input-group ${fieldClasses} tw-flex-1 tw-min-w-0 tw-relative`}>
                        {isLabelInside && label && (
                            <span
                                className="tw-absolute tw-top-1/2 tw-font-sans tw-font-normal tw-text-base tw-text-body tw-pointer-events-none tw-z-input-overlay tw-flex tw-items-center tw-gap-label-icon tw-whitespace-nowrap tw-bg-transparent"
                                style={{
                                    left: '8px',
                                    transform: 'translateY(-50%)'
                                }}
                            >
                                {label}
                                {required && <span className="tw-text-error"> *</span>}
                                {tooltip && renderTooltip()}
                            </span>
                        )}
                        {leftIcon && (
                            <span
                                className="tw-absolute tw-top-1/2 -tw-translate-y-1/2 tw-pointer-events-none tw-z-input-overlay tw-flex tw-items-center tw-text-text-secondary tw-bg-transparent"
                                style={{
                                    transform: 'translateY(-50%)',
                                    left: isLabelInside && label
                                        ? `${8 + (label + (required ? ' *' : '')).length * 8 + 8}px`
                                        : '8px'
                                }}
                            >
                                {leftIcon}
                            </span>
                        )}
                        {type === 'number' ? (
                            <NumberFormat
                                className={`form-control input-vertical-placeholder ${inputClasses} tw-relative tw-z-input-base`}
                                thousandSeparator={thousandSeparator}
                                {...props}
                                value={displayValue}
                                disabled={disabled}
                                onChange={handleNumberChange}
                                onFocus={handleNumberFocus}
                                onBlur={handleNumberBlur}
                                onValueChange={handleNumberValueChange}
                                style={resolvedInputStyle}
                                placeholder={inputConfig.placeholder}
                                decimalScale={decimalScale}
                                allowNegative={allowNegative}
                            />
                        ) : (
                            <input
                                type={type}
                                className={`form-control input-vertical-placeholder ${inputClasses} tw-relative tw-z-input-base`}
                                {...props}
                                disabled={disabled}
                                value={value}
                                style={resolvedInputStyle}
                                onFocus={handleInputFocus}
                                onBlur={handleInputBlur}
                                onChange={handleInputChange}
                                placeholder={inputConfig.placeholder}
                            />
                        )}
                        {rightIcon && (
                            <span className="tw-absolute tw-right-2 tw-top-1/2 -tw-translate-y-1/2 tw-pointer-events-none tw-z-input-overlay tw-flex tw-items-center tw-text-text-secondary tw-bg-transparent">
                                {rightIcon}
                            </span>
                        )}
                        {loading && <span className={`spinner spinner-primary ${getSpinnerClasses()}`} />}
                    </div>
                    {addOnRight && (
                        <div className="input-group-append tw-flex tw-items-stretch tw-shrink-0">
                            <span
                                className={`input-group-text ${getAddonBaseClasses(size)} tw-font-sans tw-text-base tw-text-body tw-flex tw-items-center tw-px-addon-x tw-border-l tw-border-line`}
                            >
                                {addOnRight}
                            </span>
                        </div>
                    )}
                </div>
                {countChar && (
                    <div className="tw-mt-1 tw-text-right tw-text-xs tw-text-gray-500">
                        {`${(value || '').length}/${maxChar}`}
                    </div>
                )}
            </div>
        </>
    );
}

const getSizeClasses = (size = 'default') => {
    const sizeMap = {
        default: 'tw-h-input-default tw-min-h-input-default tw-max-h-input-default',
        medium: 'tw-h-input-medium tw-min-h-input-medium tw-max-h-input-medium',
        large: 'tw-h-input-large tw-min-h-input-large tw-max-h-input-large'
    };
    return sizeMap[size] || sizeMap.default;
};

const getInputBaseClasses = (hasAddon = false) => {
    let classes = 'tw-bg-white tw-border tw-border-line tw-font-sans tw-font-normal tw-text-base tw-text-body tw-box-border tw-outline-none tw-w-full';
    if (!hasAddon) {
        classes += ' tw-rounded-input';
    } else {
        classes += ' tw-rounded-l-input tw-rounded-r-none tw-border-r-0';
    }
    return classes;
};

const getAddonBaseClasses = (size = 'default') => {
    return `tw-bg-white tw-border-t tw-border-r tw-border-b tw-border-line tw-border-l-0 tw-rounded-tr-input tw-rounded-br-input ${getSizeClasses(size)} tw-flex tw-items-center tw-box-border`;
};

const getSpinnerClasses = () => {
    return 'tw-absolute tw-top-1/2 tw-right-[45px] -tw-translate-y-1/2';
};

const getLabelClasses = () => {
    return 'tw-font-sans tw-font-normal tw-text-base tw-text-body tw-mb-[6px] tw-flex tw-items-center tw-gap-label-icon';
};

const InfoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
        <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
    </svg>
);

export default Input;
