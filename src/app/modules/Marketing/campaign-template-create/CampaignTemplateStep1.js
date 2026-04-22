import { useQuery } from "@apollo/client";
import { omit } from "lodash";
import queryString from 'querystring';
import React, { memo, useEffect, useLayoutEffect, useMemo } from "react";
import { Helmet } from 'react-helmet-async';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from 'react-router-dom';
import Select from 'react-select';
import makeAnimated from 'react-select/animated';
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import op_connector_channels from "../../../../graphql/op_connector_channels";
import { CAMPAIGN_SOURCE, OPTIONS_TYPE_MARKETING2 } from "../contexts/marketing-constants";
import useTrackingGA4 from "../../../../hooks/useTrackingGA4";
export default memo(() => {
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { setBreadcrumbs } = useSubheader()
  const { formatMessage } = useIntl()
  const animatedComponents = makeAnimated();
  const history = useHistory();
  const { trackSelect, trackView } = useTrackingGA4("sale_list");
  useLayoutEffect(() => {
    setBreadcrumbs([{ title: formatMessage({ defaultMessage: 'Tạo chương trình khuyến mãi sàn hàng loạt' }) }])
  }, []);

  const { data, loading: loadingChannel } = useQuery(op_connector_channels, {
    variables: {
      context: 'product'
    },
    fetchPolicy: 'cache-and-network'
  })

  const optionsChannel = data?.op_connector_channels?.map(channel => {
    return {
      label: channel?.name,
      logo: channel?.logo_asset_url,
      value: channel?.id,
      channel: channel?.code
    }
  })

  const currentChannel = useMemo(() => {
    return !!params?.channel ? (optionsChannel?.filter(_channel => !!_channel?.channel && _channel?.channel == params?.channel)?.length ? optionsChannel?.filter(_channel => !!_channel?.channel && _channel?.channel == params?.channel)[0] : {}) : {};
  }, [params?.channel, optionsChannel])

  const currentSource = useMemo(() => {
    return !!params?.source ? CAMPAIGN_SOURCE?.find(s => s.value == +params?.source) : CAMPAIGN_SOURCE[0]
  }, [params?.source])

  const isShopee = params?.channel == 'shopee';
  const isTiktok = params?.channel == "tiktok";
  const isUpbase = params?.channel == "upbase";

  useEffect(() => {
    trackView({
      campaign_type: 'template',
      channel: currentChannel?.label,
      page_title: 'UpS - ' + formatMessage({ defaultMessage: 'Tạo chương trình khuyến mãi sàn' }),
    });
  }, [trackView, formatMessage]);

  return (
    <Card>
      <Helmet titleTemplate={'UpS - ' + formatMessage({ defaultMessage: "Tạo chương trình khuyến mãi sàn" })} defaultTitle={'UpS - ' + formatMessage({ defaultMessage: "Tạo chương trình khuyến mãi sàn" })}>
        <meta name="description" content={'UpS - ' + formatMessage({ defaultMessage: "Tạo chương trình khuyến mãi sàn" })} />
      </Helmet>

      <CardBody>
        <div className="mb-4">
          <div className="row mb-4" style={{ marginLeft: 0 }}>
            <div className="col-12 ml-0 pl-0" style={{ zIndex: 96 }}>
              <Select
                options={optionsChannel}
                className="select-report-custom w-100"
                placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                components={animatedComponents}
                value={currentChannel}
                isLoading={loadingChannel}
                onChange={values => {
                  trackSelect({
                    action: "Chọn sàn",
                    channel: values.label,
                  });
                  history.push(`/marketing/campaign-template-create?${queryString.stringify(omit({ ...params, channel: values.channel }, ['stores']))}`.replaceAll('%2C', '\,'))
                }}
                formatOptionLabel={(option, labelMeta) => {
                  return (
                    <div>
                      {!!option.logo && (
                        <img
                          src={option.logo}
                          style={{
                            width: 15,
                            height: 15,
                            marginRight: 4,
                          }}
                        />
                      )}
                      {option.label}
                    </div>
                  );
                }}
              />
            </div>
          </div>
          {(isShopee || isTiktok || isUpbase) &&
            <div className="row mb-4" style={{ marginLeft: 0 }}>
              <div className="col-12 ml-0 pl-0" style={{ zIndex: 95 }}>
                <Select
                  options={CAMPAIGN_SOURCE}
                  className="select-report-custom w-100"
                  placeholder={formatMessage({ defaultMessage: 'Chọn Loại chương trình' })}
                  components={animatedComponents}
                  value={currentSource}
                  isLoading={loadingChannel}
                  onChange={values => {
                    history.push(`/marketing/campaign-template-create?${queryString.stringify(omit({ ...params, source: values.value }, ['stores']))}`.replaceAll('%2C', '\,'))
                  }}
                />
              </div>
            </div>}
          <div className="mb-4" style={{ marginLeft: 0 }}>
            <p className="mb-4" style={{ fontWeight: 'bold' }}>{formatMessage({ defaultMessage: 'CHƯƠNG TRÌNH CỦA SHOP' })}</p>
            <div className="row mb-4">
              {(OPTIONS_TYPE_MARKETING2[currentChannel.channel] ?? []).filter(_ => (!isTiktok && !isUpbase) || _?.source == currentSource.value).map(item => {
                if (!!item?.templateOnlyView) return null
                return <div className="col-3 mb-4 ">
                  <div
                    className="d-flex align-items-center p-4"
                    style={{ backgroundColor: '#EAEAEA', cursor: 'pointer', minHeight: 110 }}
                    onClick={() => {
                      trackSelect({
                        action: "Chọn chương trình",
                        channel: currentChannel.label,
                        source: currentSource.label,
                        template_name: item?.label,
                      });
                      history.push(`${item.basePathTemplate}?${queryString.stringify(
                        omit({
                          ...params,
                          channel: currentChannel.channel,
                          typeCampaign: item.type,
                          source: currentSource.value
                        }))}`)
                    }}>
                    <div style={{ padding: '10px', marginRight: '10px', backgroundColor: '#D9D9D9', borderRadius: '50%' }}>
                      <SVG style={{ width: 50, height: 50 }} src={toAbsoluteUrl(item.sourceIcon)} />
                    </div>
                    <div>
                      <span style={{ fontWeight: 'bold' }}>{item.title}</span>
                      {(currentChannel.channel != "tiktok" && currentChannel.channel != "shopee") && <p>{item.description}</p>}
                    </div>
                  </div>
                </div>
              })}
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  )
});
