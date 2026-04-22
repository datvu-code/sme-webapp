import React, { useMemo, useCallback } from 'react'
import { useIntl } from 'react-intl';
import { TooltipWrapper } from '../../../Finance/payment-reconciliation/common/TooltipWrapper'

import { Tabs, STATUS_TAB } from '../constants';
import ReportProductRow from './ReportProductRow';
import Tab from '../../../../../ui/common/Tab';
import { TableBasic } from '../../../../../ui/common';
const ReportTableProductSme = ({ dataTable, setSubTabTypeSme, status_tab }) => {
  const { formatMessage } = useIntl()

  const columns = useMemo(() => {
    return [
      {
        key: 'stt',
        title: <span className='text-center' style={{ width: '10%' }}>STT</span>,
        width: '10%',
        align: 'center',
      },
      {
        key: 'product',
        title: formatMessage({ defaultMessage: 'Sản phẩm' }),
        width: '70%',
      },
      {
        key: 'value',
        title: STATUS_TAB['GMV'] == status_tab ? formatMessage({ defaultMessage: 'Doanh số hiệu quả' }) : (
          <>
            {formatMessage({ defaultMessage: 'Số lượng đã bán' })}
            <TooltipWrapper note={formatMessage({ defaultMessage: "Số lượng bán hiệu quả = Tổng số lượng bán - Số lượng sản phẩm trong đơn hoàn - Số lượng sản phẩm trong đơn huỷ" })}>
              <i className="fas fa-info-circle fs-14 ml-2"></i>
            </TooltipWrapper>
          </>
        ),
        width: '20%',
        align: 'center',
      },
    ];
  }, [formatMessage, status_tab]);

  const products = useMemo(() => {
    return dataTable?.data?.products || [];
  }, [dataTable?.data?.products]);

  const renderBody = useCallback(
    (data) =>
      data.map((item, index) => (
        <ReportProductRow
          key={`product-row-${index}`}
          status_tab={status_tab}
          item={item}
          key_row={index}
        />
      )),
    [status_tab]
  );

  return (
    <div className='mt-6'>
      <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
        <div style={{ flex: 1 }}>
          <Tab
            tabs={Tabs.map((tab) => ({
              value: tab.value,
              label: formatMessage(tab.title),
              isActive: () => status_tab == tab.value,
              onClick: () => {
                setSubTabTypeSme(tab.value);
              },
            }))}
          />
        </div>
      </div>
      <TableBasic
        columns={columns}
        data={products}
        renderBody={renderBody}
        loading={dataTable?.loading}
        error={dataTable?.data?.error}
        refetch={dataTable?.data?.refetch}
        headerStickyTop="0px"
      />
    </div>
  )
}

export default ReportTableProductSme