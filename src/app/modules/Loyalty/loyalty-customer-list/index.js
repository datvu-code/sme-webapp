import { useIntl } from "react-intl";
import { useSubheader } from "../../../../_metronic/layout";
import React, { useLayoutEffect, useState, useCallback, useEffect } from "react";
import { Helmet } from "react-helmet";
import Table from "./components/Table";
import Filter from "./components/Filter";
import Actions from "./components/Actions";
import Pagination from "@/ui/common/Pagination";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import { useQuery, useMutation } from "@apollo/client";
import query_lsCustomers from "../../../../graphql/query_lsCustomers";
import mutate_lsUpdateCustomerStatus from "../../../../graphql/mutate_lsUpdateCustomerStatus";
import { useToasts } from "react-toast-notifications";

const LoyaltyCustomerList = () => {
  const { formatMessage } = useIntl();
  const { setBreadcrumbs } = useSubheader();
  const location = useLocation();
  const history = useHistory();
  const { addToast } = useToasts();
  const params = queryString.parse(location.search.slice(1, 100000));

  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [search, setSearch] = useState(params?.q || "");
  const [page, setPage] = useState(parseInt(params?.page) || 1);
  const [pageSize, setPageSize] = useState(parseInt(params?.limit) || 25);

  const searchInput = {
    page: page,
    pageSize: pageSize,
    search: search || undefined,
  };

  const {
    data: dataCustomers,
    loading: loadingCustomers,
    error: errorCustomers,
    refetch: refetchCustomers,
  } = useQuery(query_lsCustomers, {
    variables: {
      searchInput: searchInput,
    },
    fetchPolicy: "cache-and-network",
    onError: (error) => {
      console.error("Error fetching loyalty customers:", error);
    },
  });

  const [updateCustomerStatus, { loading: updatingStatus }] = useMutation(mutate_lsUpdateCustomerStatus, {
    onCompleted: (data) => {
      if (data?.lsUpdateCustomerStatus?.success) {
        addToast(
          formatMessage({
            defaultMessage: "Cập nhật trạng thái thành công!",
          }),
          { appearance: "success" }
        );
        refetchCustomers();
      } else {
        addToast(
          data?.lsUpdateCustomerStatus?.message || formatMessage({
            defaultMessage: "Cập nhật trạng thái thất bại!",
          }),
          { appearance: "error" }
        );
      }
    },
    onError: (error) => {
      console.error("Error updating customer status:", error);
      addToast(
        formatMessage({
          defaultMessage: "Lỗi cập nhật trạng thái khách hàng!",
        }),
        { appearance: "error" }
      );
    },
  });

  const customers = dataCustomers?.lsCustomers?.data?.items || [];
  const total = dataCustomers?.lsCustomers?.data?.total || 0;
  const totalPage = dataCustomers?.lsCustomers?.data?.totalPages || 0;

  useLayoutEffect(() => {
    setBreadcrumbs([
      { title: formatMessage({ defaultMessage: "Khách hàng thân thiết" }) },
    ]);
  }, [setBreadcrumbs, formatMessage]);

  useEffect(() => {
    const newPage = parseInt(params?.page) || 1;
    const newPageSize = parseInt(params?.limit) || 25;
    const newSearch = params?.q || "";

    if (newPage !== page) {
      setPage(newPage);
    }
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
    }
    if (newSearch !== search) {
      setSearch(newSearch);
    }
  }, [location.search, params, page, pageSize, search]);

  const handleSearch = useCallback(
    (value) => {
      const query = {
        ...params,
        page: 1,
        q: value,
      };
      history.push(`/loyalty/customer-list?${queryString.stringify(query)}`);
      setSearch(value);
      setPage(1);
    },
    [params, history]
  );

  const handleSelectAll = useCallback(
    (checked, data = customers) => {
      if (checked) {
        const newSelected = [
          ...selectedCustomers,
          ...data
            .filter((c) => !selectedCustomers.includes(c.id))
            .map((c) => c.id),
        ];
        setSelectedCustomers(newSelected);
      } else {
        const newSelected = selectedCustomers.filter(
          (id) => !data.some((c) => c.id === id)
        );
        setSelectedCustomers(newSelected);
      }
    },
    [selectedCustomers, customers]
  );

  const handleSelectRow = useCallback(
    (id, checked) => {
      if (checked) {
        setSelectedCustomers([...selectedCustomers, id]);
      } else {
        setSelectedCustomers(selectedCustomers.filter((_id) => _id !== id));
      }
    },
    [selectedCustomers]
  );

  const handleRetry = useCallback(() => {
    refetchCustomers();
  }, [refetchCustomers]);

  const handleActivate = useCallback((customerIds) => {
    const intIds = customerIds.map(id => parseInt(id));
    updateCustomerStatus({
      variables: {
        ids: intIds,
        updateStatusInput: "active"
      }
    });
  }, [updateCustomerStatus]);

  const handleDeactivate = useCallback((customerIds) => {
    const intIds = customerIds.map(id => parseInt(id));
    updateCustomerStatus({
      variables: {
        ids: intIds,
        updateStatusInput: "inactive"
      }
    });
  }, [updateCustomerStatus]);

  return (
    <>
    <div className="mt-4 tw-bg-white tw-rounded-lg tw-shadow-sm">
      <Helmet
        titleTemplate={`UpS - ${formatMessage({
          defaultMessage: "Khách hàng thân thiết",
        })}`}
        defaultTitle={`UpS - ${formatMessage({
          defaultMessage: "Khách hàng thân thiết",
        })}`}
      >
        <meta
          name="description"
          content={`UpS - ${formatMessage({
            defaultMessage: "Khách hàng thân thiết",
          })}`}
        />
      </Helmet>
      <div className="tw-px-4 tw-pt-4 tw-pb-2">
        <Filter search={search} onSearch={handleSearch} />
        <Actions
          selectedCustomers={selectedCustomers}
          onActivate={handleActivate}
          onDeactivate={handleDeactivate}
        />
      </div>

        <Table
          search={search}
          loading={loadingCustomers}
          error={errorCustomers}
          data={customers}
          page={page}
          pageSize={pageSize}
          total={total}
          totalPage={totalPage}
          selectedCustomers={selectedCustomers}
          onSelectAll={handleSelectAll}
          onSelectRow={handleSelectRow}
          onRetry={handleRetry}
          onActivate={handleActivate}
          onDeactivate={handleDeactivate}
          emptyTitle={
            search
              ? formatMessage({ defaultMessage: "Không tìm thấy khách hàng thân thiết nào phù hợp với từ khóa tìm kiếm" })
              : formatMessage({ defaultMessage: "Không có khách hàng thân thiết nào" })
          }
          updatingStatus={updatingStatus}
        />
    </div>
    {!errorCustomers && totalPage > 0 && (
        <div className="tw-mt-4 tw-pb-4">
          <Pagination
            page={page}
            totalPage={totalPage}
            limit={pageSize}
            totalRecord={total}
            count={customers.length}
            loading={loadingCustomers}
            basePath="/loyalty/customer-list"
            showOptions
          />
        </div>
      )}
    </>
  );
};

export default LoyaltyCustomerList;
