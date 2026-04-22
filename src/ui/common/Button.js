import React from 'react';

// Chevron down icon
const ChevronDownIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/**
 * Button component
 * @param {Object} props
 * @param {React.ReactNode} props.children - Button content/text
 * @param {React.ReactNode} props.leftIcon - Icon to display on the left (optional)
 * @param {React.ReactNode} props.rightIcon - Icon to display on the right (optional)
 * @param {string} props.variant - Button variant ('primary', 'secondary', 'link')
 * @param {string} props.size - Button size ('small', 'default', 'medium', 'large')
 * @param {boolean} props.disabled - Disabled state
 * @param {string} props.className - Additional className
 * @param {Object} props.style - Additional style
 * @param {Function} props.onClick - Click handler
 * @param {string} props.type - Button type ('button', 'submit', 'reset')
 */
const getButtonBaseClasses = () => {
    return 'tw-font-sans tw-font-medium tw-text-base tw-border-none tw-rounded-input tw-flex tw-items-center tw-justify-center tw-gap-button-icon tw-box-border tw-outline-none tw-transition-all tw-duration-button tw-ease-button tw-whitespace-nowrap';
};

const getButtonSizeClasses = (size, variant) => {
    if (variant === 'link') {
        return '';
    }
    const sizeMap = {
        small: 'tw-h-button-small tw-min-h-button-small tw-p-button-small',
        default: 'tw-h-button-default tw-min-h-button-default tw-p-button-default',
        medium: 'tw-h-button-medium tw-min-h-button-medium tw-p-button-medium',
        large: 'tw-h-button-large tw-min-h-button-large tw-p-button-large'
    };
    return sizeMap[size] || sizeMap.default;
};

const getButtonVariantClasses = (variant, disabled) => {
    if (variant === 'primary') {
        return disabled
            ? 'tw-bg-primary tw-text-white tw-opacity-50 tw-cursor-not-allowed'
            : 'tw-bg-primary tw-text-white tw-cursor-pointer';
    }
    if (variant === 'secondary') {
        return disabled
            ? 'tw-bg-secondary-disabled tw-text-text-disabled tw-opacity-50 tw-cursor-not-allowed'
            : 'tw-bg-secondary tw-text-body tw-cursor-pointer';
    }
    if (variant === 'link') {
        return disabled
            ? 'tw-bg-transparent tw-text-text-disabled tw-cursor-not-allowed tw-p-0'
            : 'tw-bg-transparent tw-text-primary tw-cursor-pointer tw-p-0';
    }
    return '';
};

const ButtonInner = ({
    children,
    leftIcon,
    rightIcon,
    variant = 'primary',
    size = 'default',
    disabled = false,
    className = '',
    style = {},
    onClick,
    type = 'button',
    ...props
}, ref) => {
    const buttonClasses = `${getButtonBaseClasses()} ${getButtonSizeClasses(size, variant)} ${getButtonVariantClasses(variant, disabled)} ${className}`.trim();

    const stateStyles = {
        primary: {
            hover: { backgroundColor: '#D93B18' },
            active: { backgroundColor: '#D93B18' },
            default: { backgroundColor: '#FF5629' }
        },
        secondary: {
            hover: { backgroundColor: '#D9D9D9' },
            active: { backgroundColor: '#CCCCCC' },
            default: { backgroundColor: '#E5E5E5' }
        },
        link: {
            hover: { color: '#E64A1F', textDecoration: 'underline' },
            active: { color: '#CC3A15', textDecoration: 'underline' },
            default: { color: '#FF5629', textDecoration: 'none' }
        }
    };

    const applyStyle = (e, state) => {
        if (disabled) return;
        const styles = stateStyles[variant]?.[state];
        if (styles) {
            const customBgColor = style?.backgroundColor;
            const stylesToApply = { ...styles };

            if (customBgColor !== undefined) {
                if (state === 'hover' || state === 'active') {
                    delete stylesToApply.backgroundColor;
                } else {
                    stylesToApply.backgroundColor = customBgColor;
                }
            }

            Object.assign(e.currentTarget.style, stylesToApply);
        }
    };

    const handleMouseEnter = (e) => {
        applyStyle(e, 'hover');
        if (props.onMouseEnter) props.onMouseEnter(e);
    };

    const handleMouseLeave = (e) => {
        if (disabled) return;
        const customBgColor = style?.backgroundColor;
        if (customBgColor !== undefined) {
            // Nếu có custom backgroundColor, giữ nguyên nó
            e.currentTarget.style.backgroundColor = customBgColor;
        } else {
            // Nếu không có, apply default từ stateStyles
            applyStyle(e, 'default');
        }
        if (props.onMouseLeave) props.onMouseLeave(e);
    };

    const handleMouseDown = (e) => {
        applyStyle(e, 'active');
        if (props.onMouseDown) props.onMouseDown(e);
    };

    const handleMouseUp = (e) => {
        applyStyle(e, 'hover');
        if (props.onMouseUp) props.onMouseUp(e);
    };

    // Merge default backgroundColor from stateStyles if no custom backgroundColor is provided
    const initialStyle = { ...style };
    if (!style?.backgroundColor && stateStyles[variant]?.default?.backgroundColor) {
        initialStyle.backgroundColor = stateStyles[variant].default.backgroundColor;
    }

    return (
        <button
            ref={ref}
            type={type}
            className={buttonClasses}
            style={initialStyle}
            disabled={disabled}
            onClick={onClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            {...props}
        >
            {leftIcon && (
                <span className="tw-flex tw-items-center">
                    {leftIcon === 'chevron-down' ? <ChevronDownIcon /> : leftIcon}
                </span>
            )}
            {children && (
                <span>{children}</span>
            )}
            {rightIcon && (
                <span className="tw-flex tw-items-center">
                    {rightIcon === 'chevron-down' ? <ChevronDownIcon /> : rightIcon}
                </span>
            )}
        </button>
    );
};

export const Button = React.forwardRef(ButtonInner);

export default Button;
