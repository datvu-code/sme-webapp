import { useIntl } from "react-intl";
import { useSubheader } from "../../../../_metronic/layout";
import { useLayoutEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useLoyaltyProgramList } from "../hooks/useLoyaltyProgramList";
import LoyaltyProgramTabs from "../LoyaltyProgramTabs";
import Filter from "./components/Filter";
import Actions from "./components/Actions";
import Table from "./components/Table";
import { PROGRAM_TYPES } from "../const";
import { Button } from "../../../../ui/common";
import Pagination from "../../../../ui/common/Pagination";

const LoyaltyProgramList = () => {
  const { formatMessage } = useIntl();
  const { setBreadcrumbs } = useSubheader();
  const [pagination, setPagination] = useState(null);

  const {
    selectedPrograms,
    search,
    page,
    pageSize,
    programType,
    channel,
    store,
    status,
    programs,
    channels,
    stores,
    allStores,
    total,
    totalPage,
    loadingPrograms,
    completingProgram,
    errorPrograms,
    handleProgramTypeChange,
    handleSearch,
    handleFilterChange,
    handleChannelChange,
    handleStoreChange,
    handleStatusChange,
    handleSelectAll,
    handleSelectRow,
    handleRetry,
    handleComplete,
    handleCreateProgram,
    getProgramTypeText,
  } = useLoyaltyProgramList();

  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: formatMessage({
          defaultMessage: "Chương trình {programType}"
        }, {
          programType: programType === PROGRAM_TYPES.redeem ? "đổi điểm" : "tích điểm"
        })
      },
    ]);
  }, [setBreadcrumbs, formatMessage, programType]);

  return (
    <>
      <Helmet
        titleTemplate={`UpS - ${formatMessage({
          defaultMessage: "Chương trình {programType}",
        }, {
          programType: getProgramTypeText()
        })}`}
        defaultTitle={`UpS - ${formatMessage({
          defaultMessage: "Chương trình {programType}",
        }, {
          programType: getProgramTypeText()
        })}`}
      >
        <meta
          name="description"
          content={`UpS - ${formatMessage({
            defaultMessage: "Chương trình {programType}",
          }, {
            programType: getProgramTypeText()
          })}`}
        />
      </Helmet>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <LoyaltyProgramTabs
          programType={programType}
          onProgramTypeChange={handleProgramTypeChange}
        />
        <Button size="default" variant="primary" onClick={handleCreateProgram}>
          {programType === PROGRAM_TYPES.redeem
            ? formatMessage({ defaultMessage: "TẠO CHƯƠNG TRÌNH ĐỔI ĐIỂM" })
            : formatMessage({ defaultMessage: "TẠO CHƯƠNG TRÌNH TÍCH ĐIỂM" })}
        </Button>
      </div>

      <Card className="mb-4">
        <CardBody>
          <Filter
            search={search}
            onSearch={handleSearch}
            values={{ channel, store, status }}
            onChannelChange={handleChannelChange}
            onStoreChange={handleStoreChange}
            onStatusChange={handleStatusChange}
            loading={loadingPrograms}
          />
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <Actions
            selectedPrograms={selectedPrograms}
            onComplete={handleComplete}
            programType={programType}
          />
          <Table
            search={search}
            loading={loadingPrograms}
            error={errorPrograms}
            data={programs}
            page={page}
            pageSize={pageSize}
            total={total}
            totalPage={totalPage}
            onPaginationChange={setPagination}
            channels={channels}
            allStores={allStores}
            selectedPrograms={selectedPrograms}
            onSelectAll={handleSelectAll}
            onSelectRow={handleSelectRow}
            onRetry={handleRetry}
            onComplete={handleComplete}
            stickyTop="60px"
            programType={programType}
            emptyTitle={
              search
                ? formatMessage({
                  defaultMessage:
                    "Không tìm thấy chương trình {programType} nào phù hợp với từ khóa tìm kiếm",
                }, {
                  programType: getProgramTypeText()
                })
                : formatMessage({
                  defaultMessage: "Không có chương trình {programType} nào",
                }, {
                  programType: getProgramTypeText()
                })
            }
            completingProgram={completingProgram}
          />
        </CardBody>
      </Card>
      {pagination && <Pagination {...pagination} />}
    </>
  );
};

export default LoyaltyProgramList;
