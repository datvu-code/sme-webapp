import React from 'react';
import { Dropdown } from 'react-bootstrap';
import ReactDOM from 'react-dom';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import AuthorizationWrapper from '../../components/AuthorizationWrapper';

const PortalDropdownMenu = ({ children, ...props }) => {
    return ReactDOM.createPortal(
        <Dropdown.Menu
            {...props}
            className={`tw-z-dropdown-menu tw-p-dropdown-menu tw-bg-white tw-rounded-input tw-shadow-dropdown-menu tw-border-none tw-min-w-dropdown-menu ${props.className || ''}`}
            style={{ maxWidth: '300px', zIndex: 1050, position: 'absolute', ...props.style }}
        >
            {children}
        </Dropdown.Menu>,
        document.body
    );
};

const ChevronDownIcon = ({ color = "rgba(0, 0, 0, 0.88)" }) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 6L8 10L12 6" stroke={color} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const getSizeClasses = (size = 'default') => {
    const sizeMap = {
        default: 'tw-h-input-default tw-min-h-input-default tw-max-h-input-default',
        medium: 'tw-h-input-medium tw-min-h-input-medium tw-max-h-input-medium',
        large: 'tw-h-input-large tw-min-h-input-large tw-max-h-input-large'
    };
    return sizeMap[size] || sizeMap.default;
};

const getToggleBaseClasses = (size = 'default') => {
    return `tw-w-full tw-p-dropdown-toggle tw-rounded-input tw-font-sans tw-text-base tw-leading-dropdown-toggle tw-flex tw-flex-row tw-items-center tw-justify-between tw-cursor-pointer tw-transition-all tw-duration-dropdown tw-ease-dropdown tw-box-border ${getSizeClasses(size)}`;
};

const getToggleVariantClasses = (variant, disabled) => {
    if (variant === 'primary') {
        return disabled
            ? 'tw-bg-primary tw-text-white tw-border-none tw-opacity-50 tw-cursor-not-allowed'
            : 'tw-bg-primary tw-text-white tw-border-none tw-cursor-pointer';
    }
    if (variant === 'secondary') {
        return disabled
            ? 'tw-bg-secondary-disabled tw-text-text-disabled tw-border-none tw-opacity-50 tw-cursor-not-allowed'
            : 'tw-bg-secondary tw-text-body tw-border-none tw-cursor-pointer';
    }
    if (variant === 'link') {
        return disabled
            ? 'tw-bg-transparent tw-text-text-disabled tw-border-none tw-cursor-not-allowed tw-p-0'
            : 'tw-bg-transparent tw-text-primary tw-border-none tw-cursor-pointer tw-p-0';
    }
    if (variant === 'outline') {
        return disabled
            ? 'tw-bg-white tw-text-text-disabled tw-border tw-border-primary tw-opacity-50 tw-cursor-not-allowed'
            : 'tw-bg-white tw-text-primary tw-border tw-border-primary tw-cursor-pointer';
    }
    return disabled
        ? 'tw-bg-white tw-text-text-disabled tw-border tw-border-border-toggle tw-opacity-50 tw-cursor-not-allowed'
        : 'tw-bg-white tw-text-body tw-border tw-border-border-toggle tw-cursor-pointer';
};

const TOGGLE_STATE_STYLES = {
    default: {
        hover: { borderColor: '#FF5629' },
        active: { borderColor: '#FF5629' },
        reset: { borderColor: 'rgba(0, 0, 0, 0.25)' },
    },
    primary: {
        hover: { backgroundColor: '#D93B18' },
        active: { backgroundColor: '#D93B18' },
        reset: { backgroundColor: '#FF5629' },
    },
    secondary: {
        hover: { backgroundColor: '#D9D9D9' },
        active: { backgroundColor: '#CCCCCC' },
        reset: { backgroundColor: '#E5E5E5' },
    },
    link: {
        hover: { color: '#E64A1F', textDecoration: 'underline' },
        active: { color: '#CC3A15', textDecoration: 'underline' },
        reset: { color: '#FF5629', textDecoration: 'none' },
    },
    outline: {
        hover: { borderColor: '#D93B18', backgroundColor: '#FFF5F3' },
        active: { borderColor: '#D93B18', backgroundColor: '#FFEBE8' },
        reset: { borderColor: '#FF5629', backgroundColor: '#FFFFFF' },
    },
};

export function DropdownWrapper({
    toggle,
    options = [],
    variant = 'default',
    size = 'default',
    drop = 'down',
    className,
    style,
    toggleProps = {},
    menuProps = {},
    showChevron = true
}) {
    const visibleOptions = options.filter(option =>
        option.condition !== undefined ? option.condition : true
    );

    const isDisabled = toggleProps.disabled;
    const stateStyles = TOGGLE_STATE_STYLES[variant] || TOGGLE_STATE_STYLES.default;

    const getChevronColor = () => {
        if (variant === 'secondary' && !isDisabled) {
            return '#000000E0';
        }
        if (variant === 'primary' && !isDisabled) {
            return '#FFFFFF';
        }
        if (variant === 'outline' && !isDisabled) {
            return '#FF5629';
        }
        return '#000000E0';
    };

    const applyToggleStyle = (e, state) => {
        if (isDisabled) return;
        const styles = stateStyles[state];
        if (styles) Object.assign(e.currentTarget.style, styles);
    };

    const TooltipWrapper = ({ tooltip, children }) => {
    if (!tooltip) return children;

    return (
        <OverlayTrigger
            placement="top"
            overlay={
                <Tooltip style={{ zIndex: 999999, maxWidth: '300px' }}>
                    {tooltip}
                </Tooltip>
            }
            style={{ zIndex: 999999}}
            container={document.body}
        >
            <div style={{ display: 'block', width: '100%' }}>
                {children}
            </div>
        </OverlayTrigger>
    );
};

    return (
        <Dropdown drop={drop} className={className} style={style}>
            <Dropdown.Toggle
                {...toggleProps}
                key={`${variant}-${isDisabled}`}
                className={`dropdown-toggle-custom ${getToggleBaseClasses(size)} ${getToggleVariantClasses(variant, isDisabled)} ${toggleProps.className || ''}`}
                style={{ ...stateStyles.reset, ...toggleProps.style }}
                onMouseEnter={(e) => {
                    applyToggleStyle(e, 'hover');
                    toggleProps.onMouseEnter?.(e);
                }}
                onMouseLeave={(e) => {
                    if (!e.currentTarget.classList.contains('show')) {
                        applyToggleStyle(e, 'reset');
                    }
                    toggleProps.onMouseLeave?.(e);
                }}
                onFocus={(e) => {
                    applyToggleStyle(e, 'hover');
                    toggleProps.onFocus?.(e);
                }}
                onBlur={(e) => {
                    if (!e.currentTarget.classList.contains('show')) {
                        applyToggleStyle(e, 'reset');
                    }
                    toggleProps.onBlur?.(e);
                }}
            >
                <div className="tw-flex tw-flex-row tw-items-center tw-justify-between tw-w-full tw-gap-2">
                    <span className="tw-flex-1 tw-text-left">{toggle}</span>
                    {showChevron && (
                        <span className="tw-flex tw-items-center tw-shrink-0">
                            <ChevronDownIcon color={getChevronColor()} />
                        </span>
                    )}
                </div>
            </Dropdown.Toggle>
            {
                visibleOptions.length > 0 && (
                    <PortalDropdownMenu {...menuProps}>
                        {visibleOptions.map((option, index) => {
                            const isItemDisabled =
                                Boolean(option.disabled) || Boolean(option.props?.disabled);
                            const item = (
                                <Dropdown.Item
                                    key={index}
                                    className={`tw-p-dropdown-item tw-h-dropdown-item tw-min-h-dropdown-item tw-font-sans tw-text-base tw-text-body tw-rounded-input tw-flex tw-items-center ${option.className || ''} ${isItemDisabled ? 'tw-cursor-not-allowed tw-opacity-50' : ''}`}
                                    onClick={option.onClick}
                                    style={option.style}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = '#F5F5F5';
                                        option.onMouseEnter?.(e);
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = 'transparent';
                                        option.onMouseLeave?.(e);
                                    }}
                                    {...(option.props || {})}
                                >
                                    {option.label}
                                </Dropdown.Item>
                            );

                            const wrappedItem = (
                                <TooltipWrapper
                                    tooltip={option.toolTipContent}
                                >
                                    {item}
                                </TooltipWrapper>
                            );


                            if (option.authKeys) {
                                return (
                                    <AuthorizationWrapper key={index} keys={option.authKeys}>
                                        {wrappedItem}
                                    </AuthorizationWrapper>
                                );
                            }

                            return item;
                        })}
                    </PortalDropdownMenu>
                )
            }
        </Dropdown>
    );
}

export default DropdownWrapper;
