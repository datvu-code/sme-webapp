import queryString from 'querystring';
import React, { useEffect, useMemo } from "react";
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import { Helmet } from 'react-helmet-async';
import { FormattedMessage, useIntl } from "react-intl";
import { Link, useLocation } from "react-router-dom";
import { useSubheader } from "../../../../_metronic/layout";
import ChannelsPage from "./ChannelsPage";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import { button_add_store, get_on_boarding_key } from '../../../../utils/onboardingKey';
import Card from "@/ui/common/Card"
import { Button } from "@/ui/common"

export default function Channels() {
  const location = useLocation()
  const params = queryString.parse(location.search.slice(1, 100000))
  const { formatMessage } = useIntl()
  const { setToolbar, appendBreadcrumbs, setBreadcrumbs } = useSubheader()

  let tab = useMemo(() => {
    try {
      let _tab = Number(params.tab)
      if (!Number.isNaN(_tab)) {
        return Math.max(1, _tab)
      } else {
        return 1
      }
    } catch (error) {
      return 1
    }
  }, [params.tab])

  useEffect(() => {
    setToolbar({
      key: '/setting/channels',
      value: ""
    })
    let title = ""
    switch (tab) {
      case 1:
        setToolbar({
          key: '/setting/channels',
          value: ""
        })
        title = formatMessage({ defaultMessage: 'Quản lý gian hàng' })
        break;
      case 2:
        setToolbar({
          key: '/setting/channels',
          value: ""
        })
        title = formatMessage({ defaultMessage: 'Cài đặt đồng bộ tồn kho' })
        break;

      default:
        break;
    }
    setBreadcrumbs([])
    appendBreadcrumbs({
      title: formatMessage({ defaultMessage: 'Cài đặt' }),
      pathname: `/setting`
    })
    appendBreadcrumbs({
      title: title,
      pathname: `/setting/channels`
    })
  }, [location.pathname, tab])

  return (
    <>
      <Helmet
        titleTemplate={formatMessage({ defaultMessage: "Kết nối gian hàng" }) + "- UpS"}
        defaultTitle={formatMessage({ defaultMessage: "Kết nối gian hàng" }) + "- UpS"}
      >
        <meta name="description" content={formatMessage({ defaultMessage: "Kết nối gian hàng" }) + "- UpS"} />
      </Helmet>
        <AuthorizationWrapper keys={['setting_channel_action']}>
          <Card isCardInline>
            <div className='tw-flex tw-justify-end'>
              <Link to='/setting/channels/add' id={get_on_boarding_key(location.pathname, button_add_store)}>
                <Button><FormattedMessage defaultMessage="THÊM GIAN HÀNG" /></Button>
              </Link>
            </div>
          </Card>
        </AuthorizationWrapper>
        <ChannelsPage />
    </>
  )
}

export const actionKeys = {
  "setting_channel_view": {
    router: '/setting/channels',
    actions: [
      "sc_store",
      "scGetTrackingLoadOrder",
      "sc_stores",
      "op_connector_channels",
      "scFindStoreProductSync",
      "scGetWarehouseMapping",
      "scSaleAuthorizationUrl"
    ],
    name: 'Danh sách quản lý gian hàng',
    group_code: 'setting_channel_list',
    group_name: 'Quản lý gian hàng',
    cate_code: 'setting_service',
    cate_name: 'Cài đặt',
  },
  "setting_channel_detail": {
    router: '/setting/channel/:id',
    actions: [
      "sc_store",
      "scSaleAuthorizationUrl",
      "scProductSyncDown",
      "scUpdateStore",
      "scLoadInfoStore",
      "scSaleAuthorizationCancel"
    ],
    name: 'Các thao tác trong màn chi tiết gian hàng',
    group_code: 'setting_channel_list',
    group_name: 'Quản lý gian hàng',
    cate_code: 'setting_service',
    cate_name: 'Cài đặt',
  },
  "setting_channel_action": {
    router: '/setting/channels',
    actions: [
      "scCreateStoreChannelOther",
      "scCheckNameStoreExist",
      "scSaleAuthorizationUrl",
      "scSaleAuthorizationCancel",
      "scSyncCategory",
      "scProductLoad",
      "scDisconnectStoreChannelOther",
      "scOrderLoad",
      "scLoadReturnOrder",
      "sc_stores",
      "sc_store",
      "op_connector_channels",
      "sc_sale_channel_categories",
      "scSyncBrandByCategory",
      "scGetLastJobTracking",
      "sc_job_tracking",
      "scFindTrackingLoadRating",
      "scReloadRatingComment",
      "query_sc_stores_basic",
      "scSaleAuthorizationGrant"
    ],
    name: 'Các thao tác trong màn quản lý gian hàng',
    group_code: 'setting_channel_list',
    group_name: 'Quản lý gian hàng',
    cate_code: 'setting_service',
    cate_name: 'Cài đặt',
  }
};
