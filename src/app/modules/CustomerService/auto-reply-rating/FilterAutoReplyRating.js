import React, { Fragment, useMemo } from 'react'
import { TABS } from './constants'
import { useHistory, useLocation } from "react-router-dom"
import queryString from "querystring"
import { useIntl } from 'react-intl'
import Tab from "../../../../ui/common/Tab"
import Alert from "../../../../ui/common/Alert"
const FilterAutoReplyRating = ({ channels }) => {
    const location = useLocation()
    const params = queryString.parse(location.search.slice(1, 100000))
    const history = useHistory()
    const { formatMessage } = useIntl()

    const tabOptions = useMemo(
        () =>
            TABS.map((tab) => ({
                label: formatMessage(tab.title),
                value: tab.key,
                isActive: () => tab.key === (params?.tab || "autoRating"),
                onClick: () =>
                    history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, tab: tab.key })}`),
            })),
        [params?.tab, params, location.pathname, history, formatMessage]
    )    

    return (
        <Fragment>
            <Alert
                type="info"
                message={formatMessage({
                    defaultMessage: "Hiện tại hệ thống đang chỉ hỗ trợ tải và trả lời đánh giá từ kênh Shopee, Lazada.",
                })}
                className="tw-mb-4"
            />
            <div className="tw-mb-4" style={{ zIndex: 1 }}>
                <Tab tabs={tabOptions} />
            </div>
        </Fragment>
    )
}

export default FilterAutoReplyRating