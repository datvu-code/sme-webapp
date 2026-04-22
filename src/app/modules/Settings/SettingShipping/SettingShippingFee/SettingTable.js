import React, { useEffect, useCallback, useMemo } from 'react';
import { useIntl } from 'react-intl';
import SettingRow from './SettingRow';
import { useSettingShippingContext } from '../SettingShippingContext';
import { TableBasic } from '../../../../../ui/common/TableBasic';

const SettingTable = ({ newRows, onRemoveNewRow, tableLoading, onAddNewRow }) => {
  const { formatMessage } = useIntl();
  const {
    listConfig,
    dataStore,
    op_connector_channels,
    loading,
    error,
    refetchFee,
  } = useSettingShippingContext();
  const isLoading = tableLoading || loading;

  const allConfigs = useMemo(
    () => [...(listConfig || []), ...(newRows || [])],
    [listConfig, newRows]
  );

  useEffect(() => {
    if (!isLoading && !error && listConfig.length === 0 && (!newRows || newRows.length === 0)) {
      onAddNewRow && onAddNewRow();
    }
  }, [isLoading, error, listConfig.length, newRows, onAddNewRow]);

  const columns = [
    {
      title: (
        <div className="tw-flex tw-items-center tw-justify-start">
          <span>{formatMessage({ defaultMessage: 'Gian hàng' })}</span>
          <span className="ml-1 text-danger">*</span>
        </div>
      ),
      key: 'store',
      width: '40%',
    },
    {
      title: (
        <div className="tw-flex tw-items-center tw-justify-start">
          {formatMessage({ defaultMessage: 'Phí vận chuyển' })}
          <span className="ml-1 text-danger">*</span>
        </div>
      ),
      key: 'fee',
      width: '40%',
    },
    {
      title: (
        <div className="tw-flex tw-items-center tw-justify-start">
          {formatMessage({ defaultMessage: 'Thao tác' })}
        </div>
      ),
      key: 'action',
      width: '20%',
    },
  ];

  const renderBody = useCallback(
    (data) => (
      <>
        {data.map((config) => (
          <SettingRow
            key={config?.id}
            listConfig={config}
            op_connector_channels={op_connector_channels ?? []}
            dataStore={dataStore?.sc_stores}
            refetch={refetchFee}
            isNew={config?.id?.toString()?.startsWith('new_')}
            onRemove={
              config?.id?.toString()?.startsWith('new_')
                ? () => onRemoveNewRow(config.id)
                : undefined
            }
            allConfigs={allConfigs}
          />
        ))}
      </>
    ),
    [
      op_connector_channels,
      dataStore?.sc_stores,
      refetchFee,
      allConfigs,
      onRemoveNewRow,
    ]
  );

  return (
    <TableBasic
      columns={columns}
      data={allConfigs}
      loading={isLoading}
      error={error}
      refetch={refetchFee}
      headerSticky={true}
      headerStickyTop={60}
      emptyMessage={formatMessage({ defaultMessage: 'Không có cấu hình phí vận chuyển nào' })}
      rowKey="id"
      renderBody={renderBody}
      innerPaddingX={16}
    />
  );
};

export default SettingTable;