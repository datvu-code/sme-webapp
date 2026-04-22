import React, { useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import Select from 'react-select';
import { useQuery, useMutation } from '@apollo/client';
import _ from 'lodash';
import query_warehouseSumTransExport from '../../../../graphql/query_warehouseSumTransExport';
import mutate_warehouseCreateRequestExportTrans from '../../../../graphql/mutate_warehouseCreateRequestExportTrans';
import { useToasts } from 'react-toast-notifications';
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import { FieldFeedbackLabel } from '../../../../_metronic/_partials/controls/forms/FieldFeedbackLabel';
import { useIntl } from 'react-intl';
import DateRangePicker from 'rsuite/DateRangePicker';
import dayjs from 'dayjs';
import { useHistory, useLocation } from 'react-router-dom';
import query_sme_brands from '../../../../graphql/query_sme_brands';
import query_smeWarehouse from '../../../../graphql/query_smeWarehouse';

const ModalExportActions = ({ openModal }) => {
  const { formatMessage } = useIntl();
  const location = useLocation();
  const history = useHistory();
  const { addToast } = useToasts();
  const [valueRangeTime, setValueRangeTime] = useState();
  const [timeSearch, setTimeSearch] = useState([]);
  const [warehouseType, setWarehouseType] = useState(1);
  const [sourcceType, setSourceType] = useState('in');
  const [warehouseIds, setWarehouseIds] = useState([]);
  const [brandIds, setBrandIds] = useState([]);

  const disabledFutureDate = (date) => {
    const unixDate = dayjs(date).unix();
    const today = dayjs()
      .startOf('day')
      .add(1, 'day')
      .unix();

    return unixDate >= today;
  };
  const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
    fetchPolicy: 'cache-and-network',
  });

  const { data: dataBrands } = useQuery(query_sme_brands, {
    fetchPolicy: 'cache-and-network',
  });

  const optionBrands = useMemo(() => {
      if(!dataBrands?.sme_brands?.length) return []
      return dataBrands?.sme_brands?.map(item =>({label: item?.name, value: item?.id}))
    }, [dataBrands])

  const warehouses = useMemo(() => {
    if (warehouseType == 2) {
      return dataWarehouse?.smeWarehouse?.data?.filter((wh) => wh?.fulfillment_by == 2);
    }
    return dataWarehouse?.smeWarehouse?.data?.filter((wh) => wh?.fulfillment_by == 1 || wh?.fulfillment_by == 3);
  }, [dataWarehouse, warehouseType]);

  const variables = useMemo(() => {
    return {
        warehouseCreateRequestExportTransInput: {
            from: timeSearch?.[0] || null,
            to: timeSearch?.[1] || null,
            trans_type: sourcceType,
            warehouse_ids: warehouseIds || [],
            warehouse_type: +warehouseType || 1,
            smeBrandIds: brandIds || []
        }
    }
  }, [timeSearch, sourcceType, warehouseIds, warehouseType, brandIds])

    const { data: total, loading: loadingTotal } = useQuery(
        query_warehouseSumTransExport,
        {
            variables: variables,
            fetchPolicy: "cache-and-network",
            skip: !timeSearch?.length
    },
    );

    const [inventoryCreateExport, { loading }] = useMutation(
        mutate_warehouseCreateRequestExportTrans,   
            {
                variables: variables,
                onCompleted: (data) => {
                if (data?.warehouseCreateRequestExportTrans.success) {
                    addToast(formatMessage({defaultMessage: 'Xuất file thay đổi tồn thực tế thành công'}), {
                    appearance: "success",
                    });
                    openModal(false);
                    history.push("/products/history-export-tab-actions");
                    return;
                }
                addToast(data?.warehouseCreateRequestExportTrans.message, {
                    appearance: "error",
                });
                },
            }
    );

    const warehouseOptions = useMemo(() => {
        return warehouses?.map(item => {
            return {
                label: item?.name,
                value: item?.id
            }
        })
    }, [warehouses])

    const warehouseTypeOptions = [
        {
            value: 1,
            label: 'Kho nhà bán'
        },
        {
            value: 2,
            label: 'Kho dịch vụ'
        }
    ]
    const sourceTypeOptions = [
        {
            value: 'in',
            label: 'Nhập kho'
        },
        {
            value: 'out',
            label: 'Xuất kho'
        }
    ]

  return (
    <>
      <LoadingDialog show={loading} />
      <Modal
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        show={true}
        onHide={() => openModal(false)}
      >
        <Modal.Header
          style={{ justifyContent: 'center', border: 'none', paddingBottom: 0 }}
        >
          <Modal.Title>
            {formatMessage({
              defaultMessage: 'Xuất file thay đổi tồn thực tế',
            })}
          </Modal.Title>
        </Modal.Header>
        <span style={{ fontStyle: 'italic' }} className="m-4">
          *
          {formatMessage({
            defaultMessage: 'Thông tin được lưu về dạng file excel',
          })}
        </span>
        <Modal.Body className="overlay overlay-block cursor-default">
          <div className="col-12">
            <div className="row mt-3 display-flex align-items-center">
              <label
                className="col-4 col-form-label"
                style={{ color: '#000000' }}
              >
                {formatMessage({ defaultMessage: 'Loại kho hàng' })}
              </label>
              <div className="col-8">
                <div
                    style={{ display: 'flex', flexDirection: 'row' }}
                    onChange={e => {
                        setWarehouseType(e.target.value)
                        setWarehouseIds([])
                    }}
                >
                    {
                        warehouseTypeOptions
                            ?.map(_option => {
                                return <label key={`_option--${_option?.value}`} className="radio mr-4">
                                    <input type="radio" name="radios1" value={_option?.value} checked={_option?.value == warehouseType} />
                                    <span className='ml-2'></span>
                                    {_option?.label}
                                </label>
                            })
                    }
                </div>
              </div>
            </div>
            <div className="row mt-3 display-flex align-items-center">
              <label
                className="col-4 col-form-label"
                style={{ color: '#000000' }}
              >
                {formatMessage({ defaultMessage: 'Tên kho' })}
              </label>
              <div className="col-8">
                <Select
                  placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                  className="w-100 custom-select-warehouse"
                  isMulti
                  isClearable
                  value={warehouseOptions?.filter((item) => warehouseIds?.includes(item?.value))}
                  options={warehouseOptions}
                  onChange={(values) => {
                    setWarehouseIds(values?.map((item) => item?.value));
                  }}
                />
              </div>
            </div>
            <div className="row mt-3 display-flex align-items-center">
              <label
                className="col-4 col-form-label"
                style={{ color: '#000000' }}
              >
                {formatMessage({ defaultMessage: 'Nhãn hàng' })}
              </label>
              <div className="col-8">
                <Select
                  placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                  className="w-100"
                  isMulti
                  isClearable
                  value={optionBrands?.filter((item) => brandIds?.includes(item?.value))}
                  options={optionBrands}
                  onChange={(values) => {
                    setBrandIds(values?.map((item) => item?.value));
                  }}
                />
              </div>
            </div>
            <div className="row mt-3 display-flex align-items-center">
              <label
                className="col-4 col-form-label"
                style={{ color: '#000000' }}
              >
                {formatMessage({ defaultMessage: 'Phát sinh từ' })}
              </label>
              <div className="col-8">
                <Select
                  placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                  className="w-100"
                  value={sourceTypeOptions?.find(item => item?.value == sourcceType)}
                  options={sourceTypeOptions}
                  onChange={(value) => {
                    setSourceType(value?.value)
                  }}
                />
              </div>
            </div>
            <div className="row mt-3 display-flex align-items-center">
              <label
                className="col-4 col-form-label"
                style={{ color: '#000000' }}
              >
                {formatMessage({ defaultMessage: 'Thời gian' })}:
                <span className="text-primary"> *</span>
              </label>
              <div className="col-8">
                <DateRangePicker
                  style={{ float: 'right', width: '100%' }}
                  character={' - '}
                  format={'dd/MM/yyyy'}
                  disabledDate={(date) => disabledFutureDate(date)}
                  placeholder={'dd/mm/yyyy - dd/mm/yyyy'}
                  placement={'left'}
                  value={valueRangeTime}
                  onChange={(values) => {
                    setValueRangeTime(values);
                    setTimeSearch([]);
                    if (!!values) {
                      let times = [
                        dayjs(values[0])
                          .startOf('day')
                          .unix(),
                        dayjs(values[1])
                          .endOf('day')
                          .unix(),
                      ];
                      setTimeSearch([...times]);

                      let rangeTimeConvert = times.map(
                        (_range) => new Date(_range * 1000)
                      );
                      setValueRangeTime(rangeTimeConvert);
                    }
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
              </div>
            </div>
            {timeSearch?.length ?   <div className="row mt-3 display-flex align-items-center">
              <label
                className="col-12 col-form-label"
                style={{ color: "#000000" }}
              >
                {formatMessage({ defaultMessage: "Tổng giao dịch phát sinh:" })}
                <span className="ml-3">
                  <strong>
                    {loadingTotal ? (
                      <span className="ml-3 mr-6 spinner spinner-primary"></span>
                    ) : (
                      +total?.warehouseSumTransExport || 0
                    )}{" "}
                  </strong>{" "}
                  {formatMessage({ defaultMessage: "giao dịch" })}
                </span>
              </label>
            </div> : null}
          </div>
        </Modal.Body>
        <Modal.Footer
          className="form"
          style={{ borderTop: 'none', justifyContent: 'center', paddingTop: 0 }}
        >
          <div className="form-group">
            <button
              type="button"
              className="btn btn-secondary mr-3"
              style={{ width: 100 }}
              onClick={() => openModal(false)}
            >
              {formatMessage({ defaultMessage: 'Đóng' })}
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-elevate"
              style={{ width: 100 }}
              onClick={() => inventoryCreateExport()}
            disabled={loadingTotal || loading || +total?.warehouseSumTransExport == 0 || !timeSearch?.length}
            >
              {formatMessage({ defaultMessage: 'Xác nhận' })}
            </button>
          </div>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ModalExportActions;
