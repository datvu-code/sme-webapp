import React, { isValidElement } from 'react';
import { useIntl } from 'react-intl';
import AuthorizationWrapper from '../../components/AuthorizationWrapper';

const Tab = ({
    tabs = [],
    rightContent,
    className = '',
    onTabClick,
    size = 'default',
}) => {
    const { formatMessage } = useIntl();

    const getSizeClasses = () => {
        switch (size) {
            case 'large':
                return {
                    fontSize: 'tw-text-md',
                    padding: 'tw-py-2 tw-px-1',
                };
            case 'default':
            default:
                return {
                    fontSize: 'tw-text-base',
                    padding: 'tw-py-2 tw-px-1',
                };
        }
    };

    const getTabClasses = (isActive) => {
        const sizeClasses = getSizeClasses();
        const baseClasses = 'tw-font-sans tw-font-medium tw-cursor-pointer tw-transition-colors tw-duration-200 tw-ease-in-out tw-relative tw-outline-none';
        const activeClasses = isActive
            ? 'tw-text-primary'
            : 'tw-text-body hover:tw-text-primary';

        return `${baseClasses} ${sizeClasses.fontSize} ${sizeClasses.padding} ${activeClasses}`;
    };

    const handleTabClick = (tab) => {
        if (tab.onClick) {
            tab.onClick(tab);
        } else if (onTabClick) {
            onTabClick(tab);
        }
    };

    const renderTabLabel = (label) => {
        if (isValidElement(label)) return label;

        if (typeof label === 'string') return label;

        if (label && typeof label === 'object' && (label.id || label.defaultMessage)) {
            return formatMessage(label);
        }

        return label;
    };

    const renderTab = (tab) => {
        const isActive = tab.isActive ? tab.isActive(tab) : false;

        const tabContent = (
            <li
                key={`tab-${tab.value}`}
                className={`tw-mr-3 tw-pb-1 tw-list-none tw-flex-shrink-0 ${tab.className || ''}`}
                style={{
                    borderBottom: isActive ? '2px solid #FF5629' : '2px solid transparent',
                }}
            >
                <a
                    className={getTabClasses(isActive)}
                    style={{
                        textDecoration: 'none',
                        lineClamp: 1,
                        width: "100%",
                        color: isActive ? '#FF5629' : undefined,
                        textAlign: 'center',
                        display: 'inline-flex',
                        alignItems: 'center',
                    }}
                    onClick={(e) => {
                        e.preventDefault();
                        handleTabClick(tab);
                    }}
                >
                    {tab.icon && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                            {tab.icon}
                        </span>
                    )}
                    {renderTabLabel(tab.label)}
                </a>
            </li>
        );

        if (tab.authKey) {
            return (
                <AuthorizationWrapper key={`tab-${tab.value}`} keys={[tab.authKey]}>
                    {tabContent}
                </AuthorizationWrapper>
            );
        }

        return tabContent;
    };

    return (
        <div className={`tw-flex tw-items-center tw-w-full tw-min-w-0 ${className}`}>
            <div className="tw-flex-1 tw-min-w-0 tw-overflow-x-auto tw-overflow-y-hidden">
                <ul className="tw-flex tw-items-center tw-list-none tw-flex-nowrap tw-p-0 tw-m-0">
                    {tabs.map(renderTab)}
                </ul>
            </div>
            {rightContent && (
                <div className="tw-flex tw-flex-shrink-0 tw-ml-2 tw-items-center">
                    {rightContent}
                </div>
            )}
        </div>
    );
};

export default Tab;
