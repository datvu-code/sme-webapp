import React, { useLayoutEffect } from 'react'
import { useSubheader } from '../../../../_metronic/layout'
import { useIntl } from 'react-intl'
import { Helmet } from 'react-helmet'
import { useQuery } from '@apollo/client'
import SVG from "react-inlinesvg"
import { toAbsoluteUrl } from '../../../../_metronic/_helpers'
import FilterAutoReplyRating from './FilterAutoReplyRating'
import TableAutoReplyRating from './TableAutoReplyRating'
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic'

const AutoReplyRating = () => {
    const { setBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()

    const { data: dataStores } = useQuery(query_sc_stores_basic, {
        variables: { context_channel: 'product' },
        fetchPolicy: "cache-and-network",
    })

    useLayoutEffect(() => {
        setBreadcrumbs([{ title: formatMessage({ defaultMessage: "Đánh giá tự động" }) }])
    }, [])

    return (
        <>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Đánh giá tự động {key}" }, { key: " - UpS" })}
                defaultTitle={formatMessage({ defaultMessage: "Đánh giá tự động {key}" }, { key: " - UpS" })}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Đánh giá tự động {key}" }, { key: " - UpS" })} />
            </Helmet>
            <FilterAutoReplyRating channels={dataStores?.op_connector_channels || []} />
            <TableAutoReplyRating dataStores={dataStores} />

            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title=" " />
                </span>
            </div>
        </>
    )
}

export default AutoReplyRating

export const actionKeys = {
    "customer_service_auto_reply_rating": {
        router: '/customer-service/auto-reply-rating',
        actions: ["sc_stores", "op_connector_channels", "scGetSetupAutomaticReplies", "scGetAutoReplyTemplate", "scDeleteTemplateReply", "scGetAutoReplyTemplate"],
        name: 'Thêm/Cập nhật mẫu đánh giá',
        group_code: 'customer_config_rate',
        group_name: 'Cài đặt trả lời đánh giá',
        cate_code: 'customer_service',
        cate_name: 'Chăm sóc khách hàng',
    },
    "customer_service_auto_reply_rating_setting": {
        router: '/customer-service/auto-reply-rating',
        actions: ["scUpdateMapTemplateInStore", "scGetSetupAutomaticReplies", "scGetAutoReplyTemplate", "scSaveReplyTemplate"],
        name: 'Cài đặt đánh giá tự động',
        group_code: 'customer_config_rate',
        group_name: 'Cài đặt trả lời đánh giá',
        cate_code: 'customer_service',
        cate_name: 'Chăm sóc khách hàng',
    }
};
