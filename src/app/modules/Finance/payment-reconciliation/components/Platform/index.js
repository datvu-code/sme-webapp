import React, { useMemo } from 'react'
import { useIntl } from 'react-intl'
import queryString from 'querystring';
import { omit, pick } from 'lodash'
import { PLATFORM_RECONCILIATION } from '../../common/Constants';
import { Tab, RadioButtonGroup, Alert } from "@/ui/common"
import Card from '@/ui/common/Card';

const Platform = ({ stores, setIds, channels, pushToUrl, channelOnUrl }) => {
  const { formatMessage } = useIntl()
  const { history, params, location } = pushToUrl

  const store_type = useMemo(() => {
    return +params?.store || ''
  }, [params?.store])

  const platformOptions = PLATFORM_RECONCILIATION.map((plf) => ({
    value: plf?.key,
    label: formatMessage(plf?.title),
  }));

  const storeOptions =
    stores?.length > 0
      ? [
          {
            value: '',
            label: formatMessage({ defaultMessage: 'Tất cả' }),
            icon: '/media/svg/cart.svg',
          },
          ...stores.map((store) => ({
            value: store?.id,
            label: store?.name,
            icon: store?.url,
          })),
        ]
      : [
          {
            value: '',
            label: formatMessage({ defaultMessage: 'Tất cả' }),
            icon: '/media/svg/cart.svg',
          },
        ];

  const isManual = params?.platform === 'manual';

  const filteredChannels = isManual
    ? channels?.filter(cn => (cn?.payment_system & 2) !== 0)
    : channels?.filter(cn => (cn?.payment_system & 1) !== 0);

  const channelOptions = [
    ...(isManual
      ? [{
          value: 'all',
          label: formatMessage({ defaultMessage: 'Tất cả' }),
        }]
      : []),

    ...(filteredChannels?.map(channel => ({
      value: channel?.code,
      label: channel?.name,
      icon: channel?.logo_asset_url,
      payment_system: channel?.payment_system,
    })) || [])
  ];

  return (
    <>
      <Alert
        className="tw-mt-2"
        type="info"
        isNoBorder
        message={formatMessage({ defaultMessage: "Các đơn hàng có thời gian hơn 150 ngày sẽ được chuyển vào Lịch sử và không thể xử lý được nữa" })}
      />

      <div className="d-flex w-100" style={{ zIndex: 1 }}>
        <div style={{ flex: 1 }}>
          <Tab
            size="large"
            tabs={[
              {
                value: 1,
                label: formatMessage({ defaultMessage: 'Trong vòng 150 ngày' }),
                isActive: () => !params?.is_old_order,
                onClick: () => {
                  history.push(
                    `${location?.pathname}?${queryString.stringify({
                      page: 1,
                    })}`
                  );
                },
              },
              {
                value: 2,
                label: formatMessage({ defaultMessage: 'Lịch sử' }),
                isActive: () => !!params?.is_old_order,
                onClick: () => {
                  history.push(
                    `${location?.pathname}?${queryString.stringify({
                      page: 1,
                      is_old_order: 1,
                    })}`
                  );
                },
              },
            ]}
          />
        </div>
      </div>
      <Card>
        {/* <CardBody> */}
          <div className='d-flex align-items-center'>
            <div
              className="text-dark mb-2 text-right"
              style={{ fontSize: "14px", fontWeight: 700, width: '11%' }}
            >
              {formatMessage({ defaultMessage: "Nền tảng đối soát" })}
            </div>
              <div className="d-flex w-100 align-items-center my-2 ml-4 col-10">
                <RadioButtonGroup
                  name="platform"
                  options={platformOptions}
                  value={params?.platform || 'ecommerce'}
                  onChange={(selectedValue) => {
                    setIds([]);

                    const paramQuery = omit(params, ['channel', 'payment_system', 'store']);

                    history.push(
                      `${location?.pathname}?${queryString.stringify({
                        ...paramQuery,
                        page: 1,
                        platform: selectedValue,
                        settlement_abnormal:
                          selectedValue === 'ecommerce'
                            ? params?.settlement_abnormal
                            : params?.settlement_abnormal != 3
                              ? params?.settlement_abnormal
                              : undefined,
                      })}`
                    );
                  }}
                />
              </div>
          </div>
          <div className='d-flex align-items-center'>
            <div
              className="text-dark mb-2 text-right"
              style={{ fontSize: "14px", fontWeight: 'bold', width: '11%' }}
            >
              {formatMessage({ defaultMessage: "Sàn" })}
            </div>
            
            <div className="d-flex w-100 align-items-center my-2 ml-4 col-10">
              <RadioButtonGroup
                name="channel"
                options={channelOptions}
                value={channelOnUrl || (isManual ? 'all' : undefined)}
                onChange={(selectedValue) => {
                  setIds([]);

                  const paramQuery = omit(params, ['store']);

                  const selectedOption = channelOptions.find(
                    opt => opt.value === selectedValue
                  );

                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...paramQuery,
                      page: 1,
                      channel: selectedValue,
                      ...(selectedValue !== 'all' && {
                        payment_system: selectedOption?.payment_system,
                      }),
                    })}`
                  );
                }}
              />
            </div>
          </div>

          <div className="d-flex align-items-center text-right">
            <div className="text-dark mb-2" style={{ fontSize: "14px", fontWeight: 'bold', width: '11%' }}>
              {formatMessage({ defaultMessage: "Gian hàng" })}
            </div>

            <div className="d-flex w-100 align-items-center my-2 ml-4 col-10">
              <RadioButtonGroup
                name="store"
                options={storeOptions}
                value={store_type || ''}
                onChange={(selectedValue) => {
                  history.push(
                    `${location?.pathname}?${queryString.stringify({
                      ...params,
                      page: 1,
                      store: selectedValue,
                    })}`
                  );
                }}
              />
            </div>
          </div>
        {/* </CardBody> */}
      </Card>
    </>
  )
}

export default Platform