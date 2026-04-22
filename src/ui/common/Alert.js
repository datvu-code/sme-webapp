import React from 'react';

const ErrorIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="7" fill="none" stroke="#FF4D4F" strokeWidth="1.5" />
        <path d="M5 5L11 11M11 5L5 11" stroke="#FF4D4F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const InfoIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="7" fill="none" stroke="#1890FF" strokeWidth="1.5" />
        <path d="M8 4V8M8 12H8.01" stroke="#1890FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const SuccessIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="7" fill="none" stroke="#52C41A" strokeWidth="1.5" />
        <path d="M5 8L7 10L11 6" stroke="#52C41A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const WarningIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="7" fill="none" stroke="#FAAD14" strokeWidth="1.5" />
        <path d="M8 4V9M8 11H8.01" stroke="#FAAD14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="8" cy="12.5" r="0.5" fill="#FAAD14" />
    </svg>
);

const CloseIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const Alert = ({
    type = 'info',
    title,
    message,
    onClose,
    isNoBorder = false,
    className = '',
}) => {
    const alertConfig = {
        error: {
            icon: <ErrorIcon />,
            titleColor: 'tw-text-error',
            bgColor: 'tw-bg-alert-error-bg',
            borderColor: 'tw-border-error',
        },
        info: {
            icon: <InfoIcon />,
            titleColor: 'tw-text-blue-500',
            bgColor: 'tw-bg-info',
            borderColor: 'tw-border-blue-500',
        },
        success: {
            icon: <SuccessIcon />,
            titleColor: 'tw-text-green-500',
            bgColor: 'tw-bg-green-50',
            borderColor: 'tw-border-green-500',
        },
        warning: {
            icon: <WarningIcon />,
            titleColor: 'tw-text-yellow-600',
            bgColor: 'tw-bg-yellow-50',
            borderColor: 'tw-border-yellow-600',
        },
    };

    const config = alertConfig[type] || alertConfig.info;

    return (
        <div
            className={`tw-flex tw-items-center tw-gap-3 tw-p-3 tw-rounded-md ${isNoBorder ? '' : 'tw-border tw-border-solid'} ${config.bgColor} ${isNoBorder ? '' : config.borderColor} ${className}`}
        >
            <div className="tw-flex-shrink-0 tw-flex tw-items-center">
                {config.icon}
            </div>
            <div className="tw-flex-1 tw-min-w-0 tw-flex tw-flex-col tw-justify-center tw-overflow-hidden">
                {title && (
                    <div className={`tw-font-sans tw-font-medium tw-text-base tw-mb-1 tw-break-words ${config.titleColor}`}>
                        {title}
                    </div>
                )}
                {message && (
                    <div className="tw-font-sans tw-font-normal tw-text-sm tw-text-body tw-leading-normal tw-break-words">
                        {message}
                    </div>
                )}
            </div>
            {onClose && (
                <button
                    onClick={onClose}
                    className="tw-flex-shrink-0 tw-ml-2 tw-cursor-pointer tw-text-text-secondary hover:tw-text-body tw-transition-colors tw-duration-200 tw-ease-in-out tw-outline-none tw-bg-transparent tw-border-none tw-p-0"
                    aria-label="Close"
                >
                    <CloseIcon />
                </button>
            )}
        </div>
    );
};

export default Alert;
