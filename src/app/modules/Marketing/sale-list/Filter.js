import dayjs from 'dayjs';
import _, { flatMap, omit } from 'lodash';
import queryString from 'querystring';
import React, { memo, useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import 'react-loading-skeleton/dist/skeleton.css';
import { useHistory, useLocation } from 'react-router-dom';
import DateRangePicker from 'rsuite/DateRangePicker';
import { CAMPAIGN_SOURCE } from '../Constants';
import Card from "../../../../ui/common/Card";
import { Input, ReSelectStandalone } from '../../../../ui/common';

const Filter = memo(
  ({
    valueRangeTime,
    setValueRangeTime,
    whereCondition,
    dataFilterStoreChannel,
  }) => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [search, setSearch] = useState(params?.q || '');

    useEffect(() => {
      setSearch(params.q);
    }, [params.q]);

    useEffect(() => {
      if (!params?.gt || !params?.lt) setValueRangeTime([]);
    }, [params?.gt, params?.lt]);

    const {
      channelsActive,
      currentChannels,
      currentStores,
      optionsStores,
      loadingStore,
      currentTypes,
      filterType,
      currentSource
    } = dataFilterStoreChannel || {};

    return (<>
      <Card className="tw-mb-4">
        <div style={{ display: 'grid', gridTemplateColumns: '6fr 3fr 3fr', gap: '8px', gridGap: '8px' }}>
          <DateRangePicker
            style={{ float: 'right', width: '100%' }}
            character={' - '}
            className="custome__style__input__date"
            format={'dd/MM/yyyy'}
            value={valueRangeTime}
            placeholder={'Chọn khoảng thời gian'}
            placement={'bottomEnd'}
            onChange={(values) => {
              let queryParams = {};
              setValueRangeTime(values);

              if (!!values) {
                let [gtCreateTime, ltCreateTime] = [
                  dayjs(values[0])
                    .startOf('day')
                    .unix(),
                  dayjs(values[1])
                    .endOf('day')
                    .unix(),
                ];
                queryParams = _.omit(
                  {
                    ...params,
                    page: 1,
                    gt: gtCreateTime,
                    lt: ltCreateTime,
                  }
                );
                let rangeTimeConvert = [
                  gtCreateTime,
                  ltCreateTime,
                ]?.map((_range) => new Date(_range * 1000));

                setValueRangeTime(rangeTimeConvert);
              } else {
                queryParams = _.omit({ ...params, page: 1 }, [
                  'gt',
                  'lt',
                ]);
              }
              history.push(
                `/marketing/sale-list?${queryString.stringify(
                  queryParams
                )}`
              );
            }}
            locale={{
              sunday: 'CN',
              monday: 'T2',
              tuesday: 'T3',
              wednesday: 'T4',
              thursday: 'T5',
              friday: 'T6',
              saturday: 'T7',
              ok: formatMessage({ defaultMessage: 'Đồng ý' }),
              today: formatMessage({ defaultMessage: 'Hôm nay' }),
              yesterday: formatMessage({ defaultMessage: 'Hôm qua' }),
              hours: formatMessage({ defaultMessage: 'Giờ' }),
              minutes: formatMessage({ defaultMessage: 'Phút' }),
              seconds: formatMessage({ defaultMessage: 'Giây' }),
              formattedMonthPattern: 'MM/yyyy',
              formattedDayPattern: 'dd/MM/yyyy',
              last7Days: formatMessage({
                defaultMessage: '7 ngày qua',
              }),
            }}
          />
          <ReSelectStandalone
            options={channelsActive}
            className="select-report-custom w-100"
            placeholder={formatMessage({ defaultMessage: 'Chọn sàn' })}
            isClearable
            isMulti
            value={currentChannels}
            isLoading={loadingStore}
            onChange={(values) => {
              const channels =
                values?.length > 0
                  ? _.map(values, 'value')?.join(',')
                  : undefined;

              history.push(
                `/marketing/sale-list?${queryString.stringify(
                  omit({ ...params, page: 1, channels }, ['stores'])
                )}`.replaceAll('%2C', ',')
              );
            }}
            formatOptionLabel={(option) => {
              return (
                <div className="d-flex align-items-center">
                  {!!option.logo && <img alt='' src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                  {option.label}
                </div>
              );
            }}
          />
          <ReSelectStandalone
            options={optionsStores}
            className="select-report-custom w-100"
            placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
            isClearable
            isMulti
            value={currentStores}
            isLoading={loadingStore}
            onChange={(values) => {
              const stores =
                values?.length > 0
                  ? _.map(values, 'value')?.join(',')
                  : undefined;

              history.push(
                `/marketing/sale-list?${queryString.stringify(
                  { ...params, page: 1, stores: stores }
                )}`.replaceAll('%2C', ',')
              );
            }}
            formatOptionLabel={(option, labelMeta) => {
              return (
                <div className="d-flex align-items-center">
                  {!!option.logo && <img alt='' src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                  {option.label}
                </div>
              )
            }}
          />

          <Input
            type="text"
            placeholder={formatMessage({ defaultMessage: 'Tìm chương trình' })}
            leftIcon={<i className="flaticon2-search-1 icon-md"></i>}
            onBlur={(e) =>
              history.push(
                `/marketing/sale-list?${queryString.stringify({
                  ...params,
                  page: 1,
                  q: e.target.value,
                })}`
              )
            }
            value={search || ''}
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.keyCode == 13) {
                history.push(
                  `/marketing/sale-list?${queryString.stringify({
                    ...params,
                    page: 1,
                    q: e.target.value,
                  })}`
                );
              }
            }}
          />
          <ReSelectStandalone
            options={CAMPAIGN_SOURCE}
            placeholder={formatMessage({ defaultMessage: 'Chọn loại chương trình' })}
            className="tw-w-full"
            isClearable
            value={CAMPAIGN_SOURCE.find(s => s.value == currentSource)}
            isLoading={loadingStore}
            onChange={(values) => {
              const types = values?.value;
              history.push(
                `/marketing/sale-list?${queryString.stringify(
                  { ...params, page: 1, currentSource: types }
                )}`.replaceAll('%2C', ',')
              );
            }}
            formatOptionLabel={(option) => {
              return (
                <div className="d-flex align-items-center">
                  {option.label}
                </div>
              );
            }}
          />
          <ReSelectStandalone
            options={filterType}
            placeholder={formatMessage({ defaultMessage: 'Chọn chương trình' })}
            className="tw-w-full tw-h-8"
            isClearable
            isMulti
            value={currentTypes}
            isLoading={loadingStore}
            onChange={(values) => {
              const types = values?.length > 0
                ? flatMap(values, 'value')?.join(',')
                : undefined;

              history.push(
                `/marketing/sale-list?${queryString.stringify(
                  { ...params, page: 1, typesFilter: types }
                )}`.replaceAll('%2C', ',')
              );
            }}
            formatOptionLabel={(option) => {
              return (
                <div className="d-flex align-items-center">
                  <img alt='' src={channelsActive?.find(c => c?.value == option?.channel)?.logo} style={{ width: 15, height: 15, marginRight: 4 }} />
                  {option.label}
                </div>
              )
            }}
          />
        </div>

      </Card>
    </>
    );
  }
);

export default Filter;
