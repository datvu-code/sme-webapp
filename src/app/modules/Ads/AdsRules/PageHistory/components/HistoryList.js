import React, { useCallback, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { TableBasic } from "@/ui/common";
import { useHistoryList } from "../hooks/useHistoryList";
import { useHistoryColumn } from "../hooks/useHistoryColumn";
import { HistoryDrawerDetail } from ".";

const HistoryList = ({ payload }) => {
  const location = useLocation();
  const [isOpenDetail, setIsOpenDetail] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const { data, loading, total, page, pageSize } = useHistoryList({
    payload,
  });

  const totalPage = total > 0 ? Math.ceil(total / pageSize) : 0;

  const onCloseDetail = useCallback(() => {
    setIsOpenDetail(false);
  }, []);

  const onViewDetail = useCallback((record) => {
    setSelectedRecord(record);
    setIsOpenDetail(true);
  }, []);

  const columns = useHistoryColumn(
    useMemo(
      () => ({
        onView: onViewDetail,
      }),
      [onViewDetail]
    )
  );

  return (
    <>
      {isOpenDetail && selectedRecord && (
        <HistoryDrawerDetail
          open={isOpenDetail}
          record={selectedRecord}
          onClose={onCloseDetail}
        />
      )}
      <TableBasic
        columns={columns}
        data={data}
        loading={loading}
        rowKey="id"
        tableStyle={{ fontSize: 14 }}
        headerSticky={true}
        headerStickyTop={60}
        pagination={{
          page,
          totalPage,
          limit: pageSize,
          totalRecord: total,
          count: data.length,
          loading,
          basePath: location.pathname,
        }}
      />
    </>
  );
};

export { HistoryList };
