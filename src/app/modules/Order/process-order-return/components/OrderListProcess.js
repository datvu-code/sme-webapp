import React, { useCallback, useRef, useState, forwardRef, useImperativeHandle, useEffect } from "react";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
// import Select from "react-select";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
// import { OPTIONS_SELECT } from "../constants";
import { useIntl } from "react-intl";
import RowTableProcessOrder from "./RowTableProcessOrder";
import { useQuery } from "@apollo/client";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import Pagination from "../view/Pagination";
import RowTableProcessOrderFail from "../../process-order-return-fail/components/RowTableProcessOrder";
import { TYPE_RETURN_ORDER, TYPE_RETURN_ORDER_FAIL } from "../constants";

const OrderListProcess = ({ values, loadingScan, state, updateState }, ref) => {
  const { formatMessage } = useIntl();
  const [page, setPage] = useState(1);
  const [dataTable, setDataTable] = useState([]);
  const [onSizePage, setOnSizePage] = useState(25);
  const inputRef = useRef();
  const { data: dataStore } = useQuery(query_sc_stores_basic, {
    fetchPolicy: "cache-and-network",
  });
  const placeholderInputSearch = `Tìm đơn hàng`;

  useImperativeHandle(ref, () => ({
    clearValue() {
      inputRef.current.value = "";
    },
  }));
  let totalRecord = dataTable?.length || 0;
  const totalPage = Math.ceil(totalRecord / onSizePage);
  const count = dataTable?.slice(onSizePage * (page - 1), onSizePage + onSizePage * (page - 1)).length

  useEffect(() => {
    setDataTable(state.dataScaned);
  }, [state.dataScaned]);

  const handleSearch = useCallback(() => {
    if (!state?.dataScaned?.length) return;
    try {
      const dataScanFilltred = state.dataScaned.filter((__order) => {
        const { other } = __order;
        const ref_order_id = other?.ref_order_id || '';
        const ref_return_id = other?.ref_return_id || '';
        const tracking_number = other?.tracking_number || '';

        return (ref_order_id.toLowerCase().includes(inputRef.current.value?.trim().toLowerCase()) ||
          ref_return_id.toLowerCase().includes(inputRef.current.value?.trim().toLowerCase()) ||
          tracking_number.toLowerCase().includes(inputRef.current.value?.trim().toLowerCase()))
      });
      if (inputRef.current.value == "") {
        setDataTable(state.dataScaned);
        setPage(1)
        return;
      }
      setDataTable(dataScanFilltred);
      setPage(1)
    } catch (err) { }
  }, [state.dataScaned, state.typeOptionSearch]);

  const RowReturnOrder = (props) => {
    return <RowTableProcessOrder {...props} />
  }

  const RowReturnOrderFail = (props) => {
    return <RowTableProcessOrderFail {...props} />
  }

  const map_row = {
    [TYPE_RETURN_ORDER]: RowReturnOrder,
    [TYPE_RETURN_ORDER_FAIL]: RowReturnOrderFail
  }
  return (
    <Card>
      <CardBody>
        <p className="text-dark mb-2" style={{ fontSize: "14px", fontWeight: 700 }}>
          {formatMessage({ defaultMessage: "Danh sách đơn cần xử lý" })}
        </p>

        <div className="form-group my-4 d-flex align-items-center">
          <div className="col-7 input-icon pl-0 ml-0" style={{ height: "fit-content" }}>
            <input
              type="text"
              aria-label="Tìm kiếm"
              className="form-control"
              ref={inputRef}
              onKeyUp={(e) => {
                if (e.keyCode == 13) {
                  handleSearch();
                }
              }}
              placeholder={placeholderInputSearch}
              style={{ height: 38, borderRadius: 0, paddingLeft: "50px" }}
            />
            <span>
              <i className="flaticon2-search-1 icon-md ml-6"></i>
            </span>
          </div>
        </div>

        <div className="warning__title mb-2 d-flex align-items-center">
          <img className="mr-2" src={toAbsoluteUrl("/media/war.png")} alt=""></img>
          <span className="text-danger fs-14">
            {formatMessage({ defaultMessage: "Chú ý: Khi đã xử lý nhập kho, thì không thể huỷ nhập kho cho đơn đã xử lý", })}
          </span>
        </div>
        <div className="warning__title mb-2 d-flex align-items-center text-info"
          style={{
            padding: "8px",
            background: "#3699ff3b",
            borderRadius: "4px"
          }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-info-circle-fill" viewBox="0 0 16 16">
            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2" />
          </svg>
          <span className="ml-2 fs-14">
            {formatMessage({ defaultMessage: 'Số lượng nhập kho có thể lớn hơn số lượng hoàn trả, nhưng không được vượt quá số lượng đã mua.' })}
          </span>
        </div>
        <div>
          <table style={{ borderBottom: "1px solid #d9d9d9", borderTop: "1px solid #d9d9d9", }} className="table table-borderless table-vertical-center fixed mb-0">
            <thead
              style={{
                background: "#F3F6F9",
                fontWeight: "bold",
                fontSize: "13px",
                zIndex: 10,
                borderRight: "1px solid #d9d9d9",
                borderLeft: "1px solid #d9d9d9",
              }}
            >
              <tr className="font-size-lg">
                <th style={{ fontSize: "14px", textAlign: "center" }} width="25%">
                  Hàng hóa sàn
                </th>
                <th style={{ fontSize: "14px", textAlign: "center" }} width="25%">
                  Hàng hóa kho
                </th>
                <th style={{ fontSize: "14px", textAlign: "center" }} width="10%">
                  ĐVT
                </th>
                <th style={{ fontSize: "14px", textAlign: "center" }} width="10%">
                  Trạng thái
                </th>

                <th style={{ fontSize: "14px", textAlign: "center" }} width="15%">
                  Số lượng nhập kho
                </th>
                <th style={{ fontSize: "14px", textAlign: "center" }} width="15%">
                  {formatMessage({ defaultMessage: "Thao tác" })}
                </th>
              </tr>
            </thead>
            <tbody style={{ borderRight: "1px solid #d9d9d9", borderLeft: "1px solid #d9d9d9", borderBottom: "1px solid d9d9d9" }}>
              {!!dataTable
                ? dataTable.slice(onSizePage * (page - 1), onSizePage + onSizePage * (page - 1))?.map((__item, index) => {
                  return (
                    map_row[__item.type_return]({
                      values: values,
                      state: state,
                      dataStore: dataStore,
                      key: index,
                      item: __item,
                      updateState: updateState,
                    })
                  )
                })
                : null}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          totalPage={totalPage}
          loading={loadingScan}
          setPage={setPage}
          limit={onSizePage}
          onSizePage={setOnSizePage}
          totalRecord={totalRecord}
          count={count}
          onPanigate={(page) => setPage(page)}
          emptyTitle={formatMessage({
            defaultMessage: "Không tìm thấy đơn hoàn phù hợp",
          })}
        />
      </CardBody>
    </Card>
  );
};

export default forwardRef(OrderListProcess);
