import React, { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { useIntl } from 'react-intl';
import dayjs from 'dayjs';
import queryString from "querystring";
import DateRangePicker from "rsuite/DateRangePicker";
import Select from "react-select";
import { HistoryRounded } from "@material-ui/icons";
import { Dropdown } from "react-bootstrap"
import { optionsSearchByTimesSettlementing, optionsSearchByTimesSettlemented, tabs, optionsSearch, optionsOverdue, subTab } from "../../../common/Constants";
import { find, omit } from 'lodash';
import { TooltipWrapper } from '../../../common/TooltipWrapper';
import ExportFileDialog from '../../../dialogs/ExportFileDialog'
import { formatNumberToCurrency } from '../../../../../../../utils';
import ImportFileDialog from '../../../dialogs/ImportFileDialog'
import { ResultImportFileDialog } from '../../../dialogs/ResultImportFileDialog';
import AuthorizationWrapper from '../../../../../../../components/AuthorizationWrapper';
import ModalUploadFile from '../../../dialogs/ModalUploadFile';
import { Tab, ReSelectStandalone, Input, Tooltip, Button } from "@/ui/common"
import _ from "lodash";
import Card from '../../../../../../../ui/common/Card';
// import { useElementOnScreen } from "../../../../../../hooks/useElementOnScreen";

import OrderCount from './OrderCount';

const STICKY_TOP_ACTION = 60;

const Filter = ({
  platform,
  coReloadOrder,
  countTab,
  channel,
  valueRangeTime,
  setDialogFinaliztion,
  setValueRangeTime,
  settlement_abnormal,
  settlement_timeout, 
  refetch,
  search_type_time,
  search_type,
  tab_type,
  setDialogProcess,
  pushToUrl,
  whereCondition,
  dataLastSync,
  settlement_abnormal_status, ids, setIds }) => {

  const CloudUploadIcon = () => (
      <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="currentColor"
          viewBox="0 0 16 16" 
      >
          <path
              fillRule="evenodd"
              d="M4.406 1.342A5.53 5.53 0 0 1 8 0c2.69 0 4.923 2 5.166 4.579C14.758 4.804 16 6.137 16 7.773 16 9.569 14.502 11 12.687 11H10a.5.5 0 0 1 0-1h2.688C13.979 10 15 8.988 15 7.773c0-1.216-1.02-2.228-2.313-2.228h-.5v-.5C12.188 2.825 10.328 1 8 1a4.53 4.53 0 0 0-2.941 1.1c-.757.652-1.153 1.438-1.153 2.055v.448l-.445.049C2.064 4.805 1 5.952 1 7.318 1 8.785 2.23 10 3.781 10H6a.5.5 0 0 1 0 1H3.781C1.708 11 0 9.366 0 7.318c0-1.763 1.266-3.223 2.942-3.593.143-.863.698-1.723 1.464-2.383z"
          />
          <path
              fillRule="evenodd"
              d="M7.646 4.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 5.707V14.5a.5.5 0 0 1-1 0V5.707L5.354 7.854a.5.5 0 1 1-.708-.708z"
          />
      </svg>
  );

  const { params, history, location } = pushToUrl;

  const { formatMessage } = useIntl();

  const [valueRangeTimeSettlementing, setValueRangeTimeSettlementing] = useState([new Date(dayjs().subtract(6, "day")), new Date(dayjs()),])

  const [exportFileDialog, setExportFileDialog] = useState(false)
  const [importFileDialog, setImportFileDialog] = useState(false)
  const [dataImportMenual, setDataImportMenual] = useState(null)

  const [valueRangeTimeSettlemented, setValueRangeTimeSettlemented] = useState([new Date(dayjs().subtract(6, "day")), new Date(dayjs()),]);

  const [inputSearchValue, setInputSearchValue] = useState('')

  const [currentStatus, setCurrentStatus] = useState(subTab[0]?.title || "");
  const [showUploadFile, setShowUploadFile] = useState(false);

  const checkTimeSearchOption = tab_type == 'PENDING' ? optionsSearchByTimesSettlementing : optionsSearchByTimesSettlemented

  useEffect(() => {
    setInputSearchValue(params?.q || '');
  }, [params]);

  useMemo(() => {
    if (!params?.gt || !params?.lt) return;

    let rangeTimeConvert = [params?.gt, params?.lt]?.map(
      (_range) => new Date(_range * 1000)
    );
    setValueRangeTime(rangeTimeConvert);
  }, [params?.gt, params?.lt]);

  const disabledFutureDate = useCallback((date) => {
    const unixDate = dayjs(date).unix();
    const fromDate = dayjs().startOf('day').add(-149, 'day').unix();
    const toDate = !!params?.is_old_order
      ? dayjs().endOf('day').add(-150, 'day').unix()
      : dayjs().endOf("day").unix();

    return !!params?.is_old_order
      ? unixDate > toDate
      : (unixDate < fromDate || unixDate > toDate);
  }, [params?.is_old_order]);

  useMemo(() => {
    if (!params.settlement_abnormal) {
      setCurrentStatus(subTab[0]?.title);
    }

    let findedStatus =
      find(subTab, { status: params?.settlement_abnormal }) ||
      find(subTab, (_status) =>
        _status?.sub?.some((_sub) => _sub?.status === params?.settlement_abnormal)
      );

    setCurrentStatus(findedStatus?.title);
  }, [params?.settlement_abnormal]);

  const store = useMemo(() => {
    return params?.store || ''
  }, [params?.store])

  const listOrderCheckingView = useMemo(() => {
    const viewTick = !dataLastSync?.verify_last_sync_status?.failed ? <>
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00DB6D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-check"><path d="M20 6 9 17l-5-5" /></svg>
      <span className="mx-2" style={{ color: '#00DB6D', fontWeight: '600' }}>{formatMessage({ defaultMessage: 'Đơn quyết toán đã cập nhật đủ' })}</span>
    </> :
      <>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FF0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-alert-triangle"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
        <span className="mx-2" style={{ color: '#FF0000', fontWeight: '600' }}>{formatMessage({ defaultMessage: `Đơn quyết toán chưa cập nhật đủ` })}</span>
      </>
    return (
      <div className='d-flex' style={{flexDirection: 'column'}}>
        <div onClick={()=>{
          history.push('/auto-reconciliation?page=1&type=6')
        }}
        style={{ display: 'flex', width: 'fit-content', position: 'relative', top: '-4px', marginLeft: 'auto', alignItems: 'center', padding: '7px', border: '1px solid #d9d9d9', borderRadius: '7px', cursor: 'pointer' }}>
          {viewTick}
        </div>
        <p>
          <span className='mr-2'>Dữ liệu thống kê từ ngày</span>
          <span style={{ color: '#00DB6D'}}>{dataLastSync?.verify_last_sync_status?.last_sync_at ? dayjs(dataLastSync?.verify_last_sync_status?.last_sync_at).format('DD/MM/YYYY') : '--'}</span>
          <span className='ml-2'>trở về trước</span>
        </p>
      </div>
    )
  }, [dataLastSync])

  const tabOptions = tabs.map((tab) => {
  const isProcessed = tab.key === 'PROCESSED';

  const count = isProcessed
    ? formatNumberToCurrency(countTab?.count_processed) || '0'
    : formatNumberToCurrency(countTab?.count_pending) || '0';

    return {
      value: tab?.key,
      label: (
        <>
          {formatMessage(tab?.title)} ({count})
        </>
      ),
      isActive: () => tab_type === tab?.key,
      onClick: () => {
        setIds([]);
        setValueRangeTimeSettlemented(null);
        setValueRangeTimeSettlementing(null);
        setInputSearchValue('');

        history.push(
          `${location.pathname}?${queryString.stringify({
            page: 1,
            platform,
            channel,
            store,
            tab: tab?.key,
            ...(params?.is_old_order
              ? { is_old_order: 1 }
              : {}),
          })}`
        );
      },
    };
  });

  const subTabOptions = subTab?.map((tab) => {
    const { title, status } = tab;

    const isActive =
      status == (params?.settlement_abnormal || "");

    return {
      value: status,

      label: (
        <>
          {formatMessage(title)}
          <span className="mx-2">
            <OrderCount
              whereCondition={whereCondition}
              settlement_abnormal={status}
              tab_type={tab_type}
            />
          </span>
        </>
      ),

      isActive: () => isActive,

      onClick: () => {
        setIds([]);

        const queryParam = omit(
          params,
          ['settlement_abnormal_status']
        );

        history.push(
          `${location?.pathname}?${queryString.stringify({
            ...queryParam,
            page: 1,
            settlement_abnormal: status,
          })}`
        );
      },
    };
  });

  const selectOptions = useMemo(() => {
    return checkTimeSearchOption.map((_time) =>
      _.omit(_time, ["placeholder"])
    );
  }, [checkTimeSearchOption]);

  const selectedSearchOption =
    optionsSearch.find(
      (_op) => String(_op?.value) === String(search_type)
    ) || optionsSearch[0];

  const overdueOptions = useMemo(() => {
    return optionsOverdue.map((op) => _.omit(op, ["placeholder"]));
  }, [optionsOverdue]);

  const selectedSearchType =
    selectOptions.find(
      (_op) => _op.value === String(search_type_time)
    ) || selectOptions[0];

  const selectedOverdueOption =
    overdueOptions.find(
      (op) => String(op.value) === String(settlement_timeout)
    ) || overdueOptions[0];

  return (
    <>
    {showUploadFile && <ModalUploadFile show={showUploadFile} onHide={() => setShowUploadFile(false)} />}
    {importFileDialog && <ImportFileDialog show={importFileDialog} setDataImportMenual={setDataImportMenual} onHide={() => setImportFileDialog(false)}/>}
    {dataImportMenual && <ResultImportFileDialog dataProcessed={dataImportMenual} onHide={() => setDataImportMenual(null)}/>}
    {exportFileDialog && <ExportFileDialog params={params} status={tab_type} show={exportFileDialog} onHide={() => setExportFileDialog(false)} />}

      <Card className="tw-mb-4">  
        <p
          className="text-dark mb-2"
          style={{ fontSize: "14px", fontWeight: 700, width: "17%" }}
        >
          {formatMessage({ defaultMessage: "Chi tiết" })}
        </p>

        <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
          <div style={{ flex: 1 }}>
            <Tab
              tabs={tabOptions}
            />
          </div>
        </div>

        <div className="mb-4 row" style={{zIndex: 95}}>
          <div className="col-5 row d-flex align-items-center">
            <div style={{ zIndex: 23 }} className="col-6 mr-0 pr-0">
              <ReSelectStandalone
                isFilter
                options={selectOptions}
                value={selectedSearchType}
                className="w-100 custom-select-order tw-rounded-r-none"
                style={{ padding: 0 }}
                onChange={(selected) => {
                  if (selected) {
                    history.push(
                      `${location?.pathname}?${queryString.stringify({
                        ...params,
                        search_type_time: selected?.value,
                      })}`
                    );
                  }
                }}
                formatOptionLabel={(option) => (
                  <div>{formatMessage(option?.label)}</div>
                )}
                hideBottom
              />
            </div>
            <div className="col-6 ml-0 pl-0">
              <DateRangePicker
                style={{ float: "right", width: "100%" }}
                character={" - "}
                className="custome__style__input__date_filter" 
                format={"dd/MM/yyyy"}
                value={valueRangeTime}
                placeholder={"dd/mm/yyyy - dd/mm/yyyy"}
                placement={"bottomEnd"}
                disabledDate={disabledFutureDate}
                onChange={(values) => {
                  let queryParams = {};
                  setValueRangeTime(values);

                  if (!!values) {
                    let [gtCreateTime, ltCreateTime] = [
                      dayjs(values[0]).startOf("day").unix(),
                      dayjs(values[1]).endOf("day").unix(),
                    ];
                    queryParams = {
                      ...params,
                      page: 1,
                      gt: gtCreateTime,
                      lt: ltCreateTime,
                    }
                    let rangeTimeConvert = [gtCreateTime, ltCreateTime]?.map(
                      (_range) => new Date(_range * 1000)
                    );
                    setValueRangeTime(rangeTimeConvert);
                  } else {
                    queryParams = omit({ ...params, page: 1 }, ["gt", "lt"]);
                  }
                  history.push(
                    `${location.pathname}?${queryString.stringify(queryParams)}`
                  );
                }}
                locale={{
                  sunday: "CN",
                  monday: "T2",
                  tuesday: "T3",
                  wednesday: "T4",
                  thursday: "T5",
                  friday: "T6",
                  saturday: "T7",
                  ok: formatMessage({ defaultMessage: "Đồng ý" }),
                  today: formatMessage({ defaultMessage: "Hôm nay" }),
                  yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                  hours: formatMessage({ defaultMessage: "Giờ" }),
                  minutes: formatMessage({ defaultMessage: "Phút" }),
                  seconds: formatMessage({ defaultMessage: "Giây" }),
                  formattedMonthPattern: "MM/yyyy",
                  formattedDayPattern: "dd/MM/yyyy",
                  // for DateRangePicker
                  last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                }}
              />
            </div>
          </div>

          <div className='col-4 row d-flex align-items-center'> 
            <div className="col-5 pr-0" style={{ zIndex: 20 }}>
              <ReSelectStandalone
                isFilter
                options={optionsSearch}
                className="w-100 custom-select-order tw-rounded-r-none"
                style={{ padding: 0 }}
                value={selectedSearchOption}
                onChange={(selected) => {
                  if (selected) {
                    history.push(
                      `${location.pathname}?${queryString.stringify({
                        ...params,
                        search_type: selected?.value,
                      })}`
                    );
                  }
                }}
                formatOptionLabel={(option) => (
                  <div>{formatMessage(option?.label)}</div>
                )}
                hideBottom
              />
            </div>
            <div className="col-7 input-icon pl-0"
              style={{ height: "fit-content" }}
            >
              <Input
                type="text"
                style={{ borderRadius: 0, borderTopRightRadius: 4, borderBottomRightRadius: 4 }}
                placeholder={search_type == 'order_ref_id' ? formatMessage({ defaultMessage: "Tìm đơn hàng" }) : formatMessage({ defaultMessage: "Tìm vận đơn" })}
                leftIcon={<i className="flaticon2-search-1 icon-md" />}
                size="default"
                onChange={(e) => {
                  setInputSearchValue(e?.target?.value)
                }}
                value={inputSearchValue || ""}
                onKeyDown={(e) => {
                  if (e.keyCode == 13) {
                    if (inputSearchValue == params?.q) {
                      refetch()
                      return
                    }
                    history.push(
                      `${location.pathname}?${queryString.stringify({
                        ...params,
                        page: 1,
                        q: inputSearchValue,
                      })}`
                    );
                  }
                }}
              />
              <span>
                <i className="flaticon2-search-1 icon-md ml-6"></i>
              </span>
            </div>
          </div>
          {tab_type == 'PROCESSED' && params?.platform != 'manual' && <div className='col-3 d-flex justify-content-end w-100'>
                {listOrderCheckingView}
          </div>}
          <div className='col-3' style={{ zIndex: 90}}>
          {tab_type == 'PENDING' && (
            <div className="w-100" style={{ zIndex: 98 }}>
              <div className="d-flex align-items-center w-100">
                <div className='d-flex align-items-center mr-2'>
                  <span style={{ whiteSpace: 'nowrap' }} >{formatMessage({ defaultMessage: 'Quá hạn' })}</span>
                  <Tooltip content={formatMessage({ defaultMessage: 'Quyết toán không được giải quyết trong vòng 24 giờ sau khi đơn hàng được hoàn thành.' })}>
                    <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                  </Tooltip>
                </div>
                <div style={{ flex: 1 }}>
                  <ReSelectStandalone
                    options={overdueOptions}
                    className="w-100 custom-select-warehouse"
                    style={{ padding: 0 }}
                    value={selectedOverdueOption}
                    onChange={(selected) => {
                      if (selected) {
                        history.push(
                          `${location.pathname}?${queryString.stringify({
                            ...params,
                            page: 1,
                            settlement_timeout: selected?.value,
                          })}`
                        );
                      }
                    }}
                    formatOptionLabel={(option) => (
                      <div>{formatMessage(option?.label)}</div>
                    )}
                    hideBottom
                  />
                </div>
              </div>
            </div>
          )
          }
          </div>
        </div>
      </Card>

      {!params?.is_old_order && tab_type == 'PROCESSED' && platform == 'ecommerce' && channel == 'shopee' && (
        <Card isCardInline>
          <div className='tw-flex tw-gap-2 tw-mb-4'>
            <Button
              variant="primary"
              leftIcon={<CloudUploadIcon />}
              onClick={() => setShowUploadFile(true)}
            >
              {formatMessage({ defaultMessage: 'Tải dữ liệu phí dịch vụ' })}
            </Button>
            <Button
              className="btn btn-secondary btn-elevate px-3"
              variant="secondary"
              onClick={(e) => {
                e.preventDefault();
                history.push("/finance/importfile-servicefee-processed");
              }}
            >
              <HistoryRounded />
            </Button>
          </div>
        </Card>
      )}

      {/* Sticky block outside Card so position:sticky works (Card has overflow-x) */}
      {tab_type == 'PENDING' && (
        <>
          <div
            style={{
              position: 'sticky',
              top: STICKY_TOP_ACTION,
              zIndex: 19,
              background: '#fff',
              width: '100%',
              padding: 16,
            }}
            className={`d-flex align-items-center ${!params?.is_old_order ? 'justify-content-between' : 'justify-content-end'}`}
          >
              {!params?.is_old_order && (
                  params?.platform == 'manual' ? (
                    <div className='d-flex align-items-center'>
                    <div className="mr-4 text-primary" style={{ fontSize: 14 }}>{formatMessage({ defaultMessage: 'Đã chọn:' })} {ids.length}</div>
                  <AuthorizationWrapper keys={['finance_settlement_order_confirm']}>
                    <button
                    onClick={() => setDialogFinaliztion(true)}
                    type="button"
                    disabled={ids?.length == 0}
                    className="btn btn-primary mr-3 px-8"
                    style={{ width: 120, background: ids?.length == 0 ? '#6c757d' : '', border: ids?.length == 0 ? '#6c757d' : '' }}
                  >
                    {formatMessage({ defaultMessage: 'Quyết toán' })}
                  </button>
                  </AuthorizationWrapper>
                    </div>
                  ) : 
                  <div className='d-flex align-items-center'>
                    <div className="mr-4" style={{ fontSize: 14 }}>
                      {formatMessage({ defaultMessage: "Đã chọn:" })}{" "}
                      <span style={{ color: ids.length > 0 ? "#ff6d49" : "#000" }}>
                        {ids.length}
                      </span>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => coReloadOrder()}
                      disabled={ids?.length == 0}
                    >
                      {formatMessage({ defaultMessage: 'Tải lại' })}
                    </Button>
      
                  </div>
              )}
              
                <div className="ml-auto d-flex" style={{ display: 'flex'}}>
                {/* {params?.platform == 'manual' && (
                  <AuthorizationWrapper keys={['finance_settlement_order_import']}>
                  <button onClick={() => setImportFileDialog(true)} type="submit" className="mr-1 w-100 btn btn-primary btn-elevate">
                  {formatMessage({ defaultMessage: 'Nhập file' })}
                  </button>
                  </AuthorizationWrapper>
                )} */}
                  <AuthorizationWrapper keys={['finance_settlement_order_export']}>
                    <div className="d-flex justify-content-end tw-gap-2">
                      <Button
                        className="btn btn-primary btn-elevate w-100"
                        variant="secondary"
                        onClick={() => setExportFileDialog(true)}
                      >
                        {formatMessage({ defaultMessage: 'Xuất file' })}
                      </Button>
                      <Button
                        className="btn btn-secondary btn-elevate px-3"
                        variant="secondary"
                        onClick={(e) => {
                          e.preventDefault();
                          history.push("/finance/exportfile-settlement-pending");
                        }}>
                        <HistoryRounded />
                      </Button>
                    </div>
                  </AuthorizationWrapper>
                </div>
            </div>
        </>
      )}

      {tab_type == 'PROCESSED' && (
        <>
          <div
            style={{
              position: 'sticky',
              top: STICKY_TOP_ACTION,
              zIndex: 19,
              background: '#fff',
              width: '100%',
              padding: 16,
            }}
          >
              <div className={`d-flex align-items-center ${!params?.is_old_order ? 'justify-content-between' : 'justify-content-end'}`}>
                {!params?.is_old_order && <div className='d-flex align-items-center'>
                
                { params?.platform !== 'manual' && (
                <>
                <div className="mr-4 text-primary" style={{ fontSize: 14 }}>{formatMessage({ defaultMessage: 'Đã chọn:' })} {ids?.length}</div>
                  {(settlement_abnormal == 2 && settlement_abnormal_status == 1) ? (
                    <>
                    <Dropdown drop='down' onSelect={() => {}} >
                        <Dropdown.Toggle disabled={ids?.length == 0} className={` btn ${ids.length ? 'btn-primary' : 'btn-darkk'}`}>
                          {formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                        </Dropdown.Toggle>
      
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => coReloadOrder()} className="mb-1 d-flex" >{formatMessage({ defaultMessage: "Tải lại" })}</Dropdown.Item>
                          
                          <AuthorizationWrapper keys={['finance_dialog_process']}>
                            <Dropdown.Item onClick={() => setDialogProcess(true)} className="mb-1 d-flex" >{formatMessage({ defaultMessage: "Xử lý đối soát bất thường" })}</Dropdown.Item>
                          </AuthorizationWrapper>
                        </Dropdown.Menu>
      
                      </Dropdown>
                    
                    </>
                  ) : (
                    <Button
                      onClick={() => coReloadOrder()}
                      disabled={ids?.length == 0}
                    >
                      {formatMessage({ defaultMessage: 'Tải lại' })}
                    </Button>
                  )}
                </>
                )}
                  
                
                </div>}
                <div className="ml-auto d-flex">
                {/* {params?.platform == 'manual' && (
                  <AuthorizationWrapper keys={['finance_settlement_order_import']}>
                  <button onClick={() => setImportFileDialog(true)} type="submit" className="mr-1 w-100 btn btn-primary btn-elevate">
                  {formatMessage({ defaultMessage: 'Nhập file' })}
                </button>
                </AuthorizationWrapper>
                )} */}
                  <AuthorizationWrapper keys={['finance_settlement_order_export']}>
                    <div className="d-flex justify-content-end tw-gap-2">
                      <Button
                        onClick={() => setExportFileDialog(true)}
                        variant="secondary"
                        className="btn btn-primary btn-elevate w-100"
                      >
                        {formatMessage({ defaultMessage: 'Xuất file' })}
                      </Button>
                      <Button
                        className="btn btn-secondary btn-elevate px-3"
                        variant="secondary"
                        onClick={(e) => {
                          e.preventDefault();
                          history.push("/finance/exportfile-settlement-processed");
                        }}>
                        <HistoryRounded className="w-4 h-4"/>
                      </Button>
                    </div>
                  </AuthorizationWrapper>
                </div>
              </div>
            
              <>
                <div
                className="d-flex w-100 mt-2"
                style={{ background: "#fff", zIndex: 1, borderBottom: 'none' }}
              >
              <div style={{ flex: 1 }}>
                <Tab
                  tabs={subTabOptions}
                />
              </div>
              </div>
              <div
                className="d-flex flex-wrap"
                style={{
                  background: "#fff",
                  zIndex: 1,
                  gap: 20,
                }}
              >
                {find(subTab, { title: currentStatus })?.sub?.length > 0 && (
                  <div
                    className="d-flex flex-wrap py-2"
                  >
                    {find(subTab, { title: currentStatus })?.sub?.map(
                      (sub_status, index) => (
                        <span
                          key={`sub-status-order-${index}`}
                          className="mr-4 py-2 px-6 d-flex justify-content-between align-items-center"
                          style={{
                            borderRadius: 20,
                            background:
                              sub_status?.status == settlement_abnormal_status
                                ? "#ff6d49"
                                : "#828282",
                            color: "#fff",
                            cursor: "pointer",
                          }}
                          onClick={() => {
                            setIds([])
                            history.push(
                              `${location.pathname}?${queryString.stringify({
                                ...params,
                                page: 1,
                                settlement_abnormal_status: sub_status?.status,
                              })}`
                            );
                          }}
                        >
                          {formatMessage(sub_status?.name)} 
                          <span className='mx-2'>
                            {/* {`(${countOrder(+status).count ?? '--'})`} */}
                            <OrderCount whereCondition={whereCondition} settlement_abnormal_status={sub_status?.status} settlement_abnormal={find(subTab, { title: currentStatus })?.status} tab_type={tab_type}/>
                          </span>
                          {/* {`(${countOrder(+sub_status?.status, true).count ?? '--'})`} */}
                        </span>
                      )
                    )}
                  </div>
                )}
              </div>
              </>
            </div>
        </>
      )}
    </>
  )
}

export default memo(Filter)