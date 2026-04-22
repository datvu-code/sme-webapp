import React, { memo, useState, useEffect } from "react";
import { useIntl } from "react-intl";
import useGetStore from "../../hooks/useGetStore";
import { PROGRAM_STATUS } from "../../const";
import { Input, ReSelectStandalone } from "../../../../../ui/common";

const Filter = memo(({ 
  search = "", 
  onSearch, 
  placeholder, 
  loading = false,
  values = {},
  onChannelChange,
  onStoreChange,
  onStatusChange
}) => {
  const { formatMessage } = useIntl();
  const [inputValue, setInputValue] = useState(search);
  const { channels, stores } = useGetStore({ channel: values?.channel || [], store: values?.store || [] });

  useEffect(() => {
    setInputValue(search);
  }, [search]);

  const handleSearch = (value) => {
    if (onSearch) {
      onSearch(value);
    }
  };

  const handleKeyDown = (e) => {
    if (e.keyCode === 13) {
      handleSearch(e.target.value);
    }
  };

  const handleBlur = (e) => {
    handleSearch(e.target.value);
  };

  // Status options
  const statusOptions = [
    { value: PROGRAM_STATUS.pending, label: formatMessage({ defaultMessage: "Sắp diễn ra" }) },
    { value: PROGRAM_STATUS.active, label: formatMessage({ defaultMessage: "Đang diễn ra" }) },
    { value: PROGRAM_STATUS.completed, label: formatMessage({ defaultMessage: "Đã kết thúc" }) },
  ];

  const formatOptionWithLogo = (option) => (
    <div className="d-flex align-items-center">
      {!!option.logo && (
        <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />
      )}
      <span>{option.label}</span>
    </div>
  );

  return (
    <div className="mb-4">
      <div className="row mb-4">
        <div className="col-6">
          <Input
            type="text"
            placeholder={
              placeholder ||
              formatMessage({
                defaultMessage: "Tìm kiếm theo tên chương trình",
              })
            }
            value={inputValue || ""}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={(e) => handleBlur(e)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
        </div>

        <div className="col-2" style={{ position: "relative", zIndex: 9 }}>
          <ReSelectStandalone
            options={channels}
            placeholder={formatMessage({ defaultMessage: "Chọn sàn" })}
            isClearable
            isMulti
            value={values?.channel || []}
            isLoading={loading}
            formatOptionLabel={formatOptionWithLogo}
            onChange={(val) => {
              if (val && val.some((o) => o.code === "all")) {
                onChannelChange?.(channels.filter((c) => c.code !== "all"));
                return;
              }
              onChannelChange?.(val || []);
            }}
          />
        </div>

        <div className="col-2" style={{ position: "relative", zIndex: 5 }}>
          <ReSelectStandalone
            options={stores}
            placeholder={formatMessage({ defaultMessage: "Chọn gian hàng" })}
            isClearable
            isMulti
            value={values?.store || []}
            isLoading={loading}
            formatOptionLabel={formatOptionWithLogo}
            onChange={(val) => {
              if (val && val.some((o) => o.code === "all")) {
                onStoreChange?.(stores.filter((s) => s.code !== "all"));
                return;
              }
              onStoreChange?.(val || []);
            }}
          />
        </div>

        <div className="col-2">
          <ReSelectStandalone
            options={statusOptions}
            placeholder={formatMessage({ defaultMessage: "Trạng thái" })}
            isClearable
            value={statusOptions.find((opt) => opt.value === values?.status) ?? null}
            onChange={(selectedOption) => onStatusChange?.(selectedOption)}
          />
        </div>
      </div>
    </div>
  );
});

export default Filter;
