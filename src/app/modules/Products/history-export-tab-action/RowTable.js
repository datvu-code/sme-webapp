import React from "react";
import dayjs from "dayjs";
import { useMutation } from "@apollo/client";
// import mutate_inventoryCreateExportRequest from "../../../../graphql/mutate_inventoryCreateExportRequest";
import mutate_warehouseRetryRequestExportTransaction from "../../../../graphql/mutate_warehouseRetryRequestExportTransaction";
import { AssignmentReturned } from "@material-ui/icons";
import { useToasts } from "react-toast-notifications";
import { saveAs } from "file-saver";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { useIntl } from "react-intl";


const RowTable = ({ refetch, data, dataWarehouse }) => {
  const { addToast } = useToasts();
  const {formatMessage} = useIntl()
  const getWarehouse = (ids) => {
    const warehouses =  dataWarehouse?.smeWarehouse?.data.filter((wh) => {
      return ids?.includes(wh?.id)
    });
    return warehouses?.map(item => item?.name)
  };

  const [warehouseRetryRequestExportTransaction, { loading: loadingRetry }] = useMutation(
    mutate_warehouseRetryRequestExportTransaction
  );
  return (
    <>
      {<LoadingDialog show={loadingRetry} />}
      {data.map((_item, index) => (
        <tr
          key={index}
          className="borderRight"
          style={{ borderBottom: "1px solid #d9d9d9" }}
        >
          <td  style={{ verticalAlign: "top" }} className="pt-1 pb-1">
          {!!_item?.filter?.warehouse_ids?.length ?<div className="d-flex flex-column">
            {   
                dataWarehouse?.smeWarehouse?.data?.filter(wh => {
                    return _item?.filter?.warehouse_ids?.includes(wh?.id)
                })
                ?.map(item => {
                    return <span>{item?.name}</span>
                })
            }
            </div> : <span>Tất cả</span>}
          </td>
          <td style={{ verticalAlign: "top" }} className="pt-4 pb-1">
            {_item.filter?.trans_type == 'in' ? 'Nhập kho' : 'Xuất kho'}
          </td>
          <td style={{ verticalAlign: "top" }} className="pt-4 pb-1">
            <span>Từ {_item?.filter?.from
              ? dayjs(_item?.filter?.from*1000).format("DD/MM/YYYY")
              : "--"} đến {_item?.filter?.to
                ? dayjs(_item?.filter?.to*1000).format("DD/MM/YYYY")
                : "--"}</span>
          
          </td>
          <td style={{ verticalAlign: "top" }} className="pt-4 pb-1">
            {_item?.total}
          </td>
          <td style={{ verticalAlign: "top" }} className="pt-4 pb-1">
            {_item?.created_at
              ? dayjs(_item?.created_at).format("DD/MM/YYYY HH:mm")
              : "--"}
          </td>
          <td>
            {_item.status == "error" ? (
              <span
              role="button"
                className="text-primary"
                onClick={(e) => {
                  e.preventDefault();
                  warehouseRetryRequestExportTransaction({
                    variables: {
                        id: +_item?.id
                    },
                    onCompleted: (data) => {
                      if (data?.warehouseRetryRequestExportTransaction.success) {
                        refetch();
                        addToast(data?.warehouseRetryRequestExportTransaction.message, {
                          appearance: "success",
                        });
                        return;
                      }
                      addToast(data?.warehouseRetryRequestExportTransaction.message, {
                        appearance: "error",
                      });
                    },
                  });
                }}
              >
                {formatMessage({defaultMessage:"Thử lại"})}
              </span>
            ) : _item.status == "done" ? (
              <a
                href={_item?.path_download}
                className="btn btn-primary"
              >
                <AssignmentReturned /> {formatMessage({defaultMessage:"Tải file"})}
              </a>
            ) : (
              ""
            )}
          </td>
        </tr>
      ))}
    </>
  );
};

export default RowTable;
