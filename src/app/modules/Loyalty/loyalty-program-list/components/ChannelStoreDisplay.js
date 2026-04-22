export const ChannelStoreDisplay = ({
    record,
    channels = [],
    allStores = [],
    expands = [],
    setExpands = null,
    formatMessage = null,
    maxDisplay = 2,
  }) => {
    const { channelIds = [], storeIds = [] } = record;
  
    // Lọc channels và stores
    const matchedChannels = channels.filter((channel) =>
      channelIds.includes(channel.value)
    );
    const matchedStores = allStores.filter((store) =>
      storeIds.includes(store.ref_shop_id)
    );
  
    // Kiểm tra expand state
    const isExpanded = expands?.some((_id) => _id?.id == record?.id);
  
    // Toggle expand function
    const handleToggleExpand = () => {
      if (setExpands) {
        if (isExpanded) {
          setExpands((prev) => prev.filter((_id) => _id.id != record.id));
        } else {
          setExpands((prev) => prev.concat([record]));
        }
      }
    };
    const displayStores = isExpanded
      ? matchedStores
      : matchedStores.slice(0, maxDisplay);
  
    return (
      <>
        <div className="d-flex align-items-center flex-wrap mt-2" style={{ gap: 6 }}>
          {displayStores.map((store, index) => (
            <div
              key={`store-${index}`}
              className="d-flex align-items-center mr-4"
            >
              <img
                style={{ width: 15, height: 15 }}
                src={store.logo}
                className="mr-2"
                alt={store.label}
                title={store.label}
              />
              <span>{store.label}</span>
            </div>
          ))}
        </div>
        {(matchedChannels.length > maxDisplay ||
          matchedStores.length > maxDisplay) &&
          setExpands && (
            <div
              role="button"
              className="text-primary mt-1"
              onClick={handleToggleExpand}
            >
              {isExpanded
                ? formatMessage
                  ? formatMessage({ defaultMessage: "Thu gọn" })
                  : "Thu gọn"
                : formatMessage
                ? formatMessage({ defaultMessage: "Xem thêm" })
                : "Xem thêm"}
            </div>
          )}
      </>
    );
  };
  