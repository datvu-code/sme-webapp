import clsx from 'clsx';
import React, { Fragment, memo, useState } from 'react';
import { useIntl } from 'react-intl';
import DetailTabOrderByUnified from './DetailTabOrderByUnified';
import DetailTabReturnOrderByUnified from './DetailTabReturnOrderByUnified';

const DetailUnifiedCustomerOrder = ({ optionsStore }) => {
    const { formatMessage } = useIntl();
    const [currentTab, setCurrentTab] = useState(1);

    const tabOrder = [
        {
            id: 1,
            title: formatMessage({ defaultMessage: 'Đơn hàng' }),
            component: <DetailTabOrderByUnified optionsStore={optionsStore} />
        },
        {
            id: 2,
            title: formatMessage({ defaultMessage: 'Đơn hoàn' }),
            component: <DetailTabReturnOrderByUnified optionsStore={optionsStore} />
        },
    ]

    return (
        <Fragment>
            <div className="d-flex my-4" style={{ zIndex: 1 }}>
                <div style={{ flex: 1 }}>
                    <ul className="nav nav-tabs">
                        {tabOrder.map(tab => (
                            <li
                                key={`customer-order-tab-${tab.id}`}
                                className="nav-item"
                                onClick={() => setCurrentTab(tab?.id)}
                            >
                                <a
                                    className={clsx('nav-link fs-14', { active: currentTab == tab.id })}
                                >
                                    <span>{tab?.title}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            {tabOrder?.find(tab => tab.id == currentTab)['component']}
        </Fragment>
    )
};

export default memo(DetailUnifiedCustomerOrder);