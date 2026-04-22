import React, { memo, useState, useEffect } from "react";
import { useIntl } from "react-intl";
import { Input } from "../../../../../ui/common";

const Filter = memo(({ search = "", onSearch, placeholder }) => {
  const { formatMessage } = useIntl();
  const [inputValue, setInputValue] = useState(search);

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

  return (
    <div className="mb-4" style={{ maxWidth: 531 }}>
      <Input
        type="text"
        placeholder={
          placeholder ||
          formatMessage({
            defaultMessage: "Tìm theo tên, mã khách hàng, số điện thoại",
          })
        }
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
});

export default Filter;
