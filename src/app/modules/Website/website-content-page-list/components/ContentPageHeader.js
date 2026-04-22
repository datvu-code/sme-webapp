import React from 'react';
import { useIntl } from 'react-intl';
import { useContentPageContext } from '../../context/ContentPageContext';

const ContentPageHeader = () => {
    const { formatMessage } = useIntl();
    const { activeTab, setActiveTab, searchValue, setSearchValue, tabCounts } = useContentPageContext();

    const tabs = [
        { key: 'all', label: formatMessage({ defaultMessage: 'Tất cả trang' }), count: tabCounts?.all || 0 },
        { key: 'visible', label: formatMessage({ defaultMessage: 'Hiển thị' }), count: tabCounts?.visible || 0 },
        { key: 'hidden', label: formatMessage({ defaultMessage: 'Đã ẩn' }), count: tabCounts?.hidden || 0 },
    ];

    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'row', gap: '8px' }}>
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                        <div
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            style={{
                                padding: '8px 16px',
                                cursor: 'pointer',
                                borderRadius: '6px',
                                backgroundColor: isActive ? '#F2F2F7' : 'transparent',
                                color: isActive ? '#072835' : '#8E8E93',
                                fontSize: '14px',
                                fontWeight: 500,
                                transition: 'all 0.2s ease',
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive) {
                                    e.currentTarget.style.backgroundColor = '#F2F2F7';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }
                            }}
                        >
                            {tab.label} ({tab.count})
                        </div>
                    );
                })}
            </div>
            <div style={{ width: '300px' }}>
                <div className="input-icon">
                    <input
                        type="text"
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        style={{ paddingLeft: 'calc(1.5em + 1.3rem + 8px)', borderRadius: 8 }}
                        className="form-control"
                        placeholder={formatMessage({ defaultMessage: "Tìm kiếm trang" })}
                    />
                    <span><i className="flaticon2-search-1 icon-md ml-2"></i></span>
                </div>
            </div>
        </div>
    );
};

export default ContentPageHeader;
