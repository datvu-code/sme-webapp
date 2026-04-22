import React, { Fragment, memo, useMemo, useState, useEffect } from 'react';
import { useHistory, useLocation } from "react-router-dom";
import { useMutation } from "@apollo/client";
import queryString from 'querystring';
import find from 'lodash/find';
import map from 'lodash/map';
import omit from 'lodash/omit';
import DateRangePicker from 'rsuite/DateRangePicker';
import dayjs from 'dayjs';
import { useIntl } from 'react-intl';
import mutate_scDeleteJobStockTracking from '../../../../../graphql/mutate_scDeleteJobStockTracking';
import LoadingDialog from '../../product-new/LoadingDialog';
import ConfirmDialog from '../dialog/ConfirmDialog';
import { useToasts } from 'react-toast-notifications';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { Input, ReSelectStandalone, Button } from '../../../../../ui/common';

const ProductsFilter = memo(({ products, defaultWarehouse,
  //  dataWarehouse,
  dataStore, loadingStore, dataScWareHouse, variant = 'full' }) => {
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const [valueRangeTime, setValueRangeTime] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState(params?.search || '');
  const { addToast } = useToasts()
  const { formatMessage } = useIntl()

  useEffect(() => {
    setSearchQuery(params?.search || '');
  }, [params?.search]);

  useMemo(
    () => {
      if (!params?.gt || !params?.lt) return;

      let rangeTimeConvert = [params?.gt, params?.lt]?.map(
        _range => new Date(_range * 1000)
      );
      setValueRangeTime(rangeTimeConvert)
    }, [params?.gt, params?.lt]
  );


  const [current, options] = useMemo(() => {
    let _options = dataStore?.sc_stores
      .map(_store => {
        let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
        return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
      }) || [];

    let _current = _options.find(_store => _store.value == params?.store) || null
    return [_current, _options]
  }, [dataStore, params]);


  const [deleteJobStockTracking, { loading }] = useMutation(mutate_scDeleteJobStockTracking, {
    awaitRefetchQueries: true,
    refetchQueries: ['scGetJobStockTracking'],
    variables: {
      ids: products?.map(product => product?.id)
    }
  });

  const handleDeleteJobStockTracking = async () => {
    const { data } = await deleteJobStockTracking()

    if (data?.scDeleteJobStockTracking?.success) {
      addToast(formatMessage({ defaultMessage: 'Xoá lịch sử đẩy tồn thành công.' }), { appearance: 'success' })
    } else {
      addToast(formatMessage({ defaultMessage: 'Xoá lịch sử đẩy tồn thất bại.' }), { appearance: 'error' })
    }
  }

  const handlePushSearch = (q) => {
    history.push(`/product-stores/list-stock-tracking?${queryString.stringify({
      ...params,
      page: 1,
      search: q
    })}`);
  };

  return (
    <Fragment>
      {showDialog && <ConfirmDialog title={formatMessage({ defaultMessage: 'Bạn có chắc chắn muốn xoá lịch sử đẩy tồn?' })} show={showDialog} onHide={() => setShowDialog(false)} onConfirm={handleDeleteJobStockTracking} />}
      <LoadingDialog show={loading} />
      <div>
        {variant !== 'actionOnly' && (
        <div className="form-group row mb-0">
          <div className="col-3" style={{ zIndex: 1 }}>
            <div className="d-flex align-items-center mr-2 mb-1">
              <span className="tw-text-sm tw-text-body">{formatMessage({ defaultMessage: 'Tên sản phẩm, SKU' })}</span>
            </div>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onBlur={() => handlePushSearch(searchQuery)}
              onKeyDown={(e) => {
                if (e.keyCode === 13) {
                  e.preventDefault();
                  handlePushSearch(searchQuery);
                }
              }}
              placeholder={formatMessage({ defaultMessage: "Tên sản phẩm, SKU" })}
              leftIcon={<i className="flaticon2-search-1 icon-md" />}
            />
          </div>
          <div className='col-3' style={{ zIndex: 9 }}>
            <div className="d-flex align-items-center mr-2 mb-1">
              <span className="tw-text-sm tw-text-body">{formatMessage({ defaultMessage: 'Gian hàng' })}</span>
            </div>
            <ReSelectStandalone
              options={options}
              placeholder={formatMessage({ defaultMessage: 'Gian hàng' })}
              isClearable
              isLoading={loadingStore}
              value={current}
              onChange={(value) => {
                if (!!value) {
                  history.push(`/product-stores/list-stock-tracking?${queryString.stringify({
                    ...params,
                    page: 1,
                    store: value.value
                  })}`);
                } else {
                  history.push(`/product-stores/list-stock-tracking?${queryString.stringify({
                    ...params,
                    page: 1,
                    store: undefined
                  })}`);
                }
              }}
              formatOptionLabel={(option) => (
                <div className="d-flex align-items-center">
                  {!!option.logo && <img src={option.logo} alt="" style={{ width: 20, height: 20, marginRight: 8 }} />}
                  <span>{option.label}</span>
                </div>
              )}
              hideBottom
            />
          </div>
          <div className="col-3" style={{ zIndex: 90 }}>
            <div className="d-flex align-items-center mr-2 mb-1">
              <span className="tw-text-sm tw-text-body">{formatMessage({ defaultMessage: 'Kho kênh bán' })}</span>
            </div>
            <ReSelectStandalone
              placeholder={formatMessage({ defaultMessage: "Kho kênh bán" })}
              isClearable={false}
              value={
                find(
                  map(dataScWareHouse?.scGetWarehouses, (_item) => ({
                    value: _item?.id,
                    label: _item?.warehouse_name,
                  })),
                  (_item) => _item?.value == params?.scWarehouseId
                )
                || {
                  value: defaultWarehouse?.value,
                  label: defaultWarehouse?.name,
                }
              }
              options={[
                { value: 0, label: formatMessage({ defaultMessage: 'Tất cả' }) },
                ...(map(dataScWareHouse?.scGetWarehouses, (_item) => ({
                  value: _item?.id,
                  label: _item?.warehouse_name,
                })) || [])
              ]}
              onChange={(values) => {
                if (!values) {
                  history.push(
                    `/product-stores/list-stock-tracking?${queryString.stringify(
                      omit({ ...params }, ["scWarehouseId"])
                    )}`
                  );
                  return;
                }
                history.push(
                  `/product-stores/list-stock-tracking?${queryString.stringify({
                    ...params,
                    page: 1,
                    scWarehouseId: values.value
                  })}`
                );
              }}
              hideBottom
            />
          </div>
          <div className="col-3">
            <div className="d-flex align-items-center mr-2 mb-1">
              <span className="tw-text-sm tw-text-body">{formatMessage({ defaultMessage: 'Thời gian đẩy' })}</span>
            </div>
            <div className="d-flex align-items-center" style={{ height: 32 }}>
              <DateRangePicker
                style={{ width: '100%', height: 32 }}
                character={' - '}
                format={'dd/MM/yyyy'}
                value={valueRangeTime}
                placeholder={formatMessage({ defaultMessage: 'dd/mm/yyyy - dd/mm/yyyy' })}
                placement={'bottomEnd'}
                onChange={(values) => {
                  setValueRangeTime(values);
                  let queryParams = {};
                  if (!!values) {
                    const [gtCreateTime, ltCreateTime] = [dayjs(values[0]).startOf('day').unix(), dayjs(values[1]).endOf('day').unix()];
                    queryParams = { ...params, gt: gtCreateTime, lt: ltCreateTime };
                  } else {
                    queryParams = omit({ ...params }, ['gt', 'lt']);
                  }
                  history.push(`/product-stores/list-stock-tracking?${queryString.stringify(queryParams)}`);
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
                  last7Days: formatMessage({ defaultMessage: '7 ngày qua' })
                }}
              />
            </div>
          </div>
        </div>
        )}
        {variant !== 'filterOnly' && (
        <div>
            <div className="col-12 d-flex align-items-center justify-content-between tw-px-4 tw-pt-4">
              <div className="d-flex align-items-center">
                <AuthorizationWrapper keys={['product_store_stock_delete']}>
                  <Button
                    variant="secondary"
                    disabled={products?.length === 0}
                    onClick={() => setShowDialog(true)}
                    style={{ minWidth: 120 }}
                  >
                    {formatMessage({ defaultMessage: "Xóa lịch sử" })}
                  </Button>
                </AuthorizationWrapper>
                <div className="mr-4 tw-ml-4 tw-text-body tw-font-normal" style={{ fontSize: 14 }}>
                  <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn:" })} </span>
                  <span className={(products?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                    {products?.length ?? 0} {formatMessage({ defaultMessage: "sản phẩm" })}
                  </span>
                </div>
              </div>
            </div>
        </div>
        )}
      </div>
    </Fragment>
  );
})

export default ProductsFilter;
