import React, { useCallback, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { Helmet } from "react-helmet";
import { useQuery, useMutation, useLazyQuery } from "@apollo/client";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";
import ModalNote from "./dialogs/ModalNote";
import query_coGetReturnOrder from "../../../../graphql/query_coGetReturnOrder";
import client from "../../../../apollo";
import { Formik } from "formik";
import ModalUploadFile from "./dialogs/ModalUploadFile";
import { ModalFileUploadResults, ModalImportResult, } from "./dialogs/ModalResults";
import InfoProcess from "./components/InfoProcess";
import OrderListProcess from "./components/OrderListProcess";
import { Card } from "../../../../_metronic/_partials/controls";
import * as Yup from "yup";
import { useToasts } from "react-toast-notifications";
import { useOnKeyPress } from "../../../../hooks/useOnKeyPress";
import { RouterPrompt } from "../../../../components/RouterPrompt";
import ModalEditNote from "./dialogs/ModalEditNote";
import { TYPE_RETURN_ORDER, TYPE_RETURN_ORDER_FAIL } from "./constants";
import mutate_coMultipleImportWarehouse from "../../../../graphql/mutate_coMultipleImportWarehouse";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { ModalConfirmDeleteOrder, ModalConfirmImport, ModalConfirmReset, ModalDetailCombo, ModalNotification } from "./dialogs/ModalConfirm";
import query_sme_catalog_stores from "../../../../graphql/query_sme_catalog_stores";
import { sum, flatten } from "lodash";
import ExitPrompt from "../../../../hooks/ExitPrompt";
import query_coGetPackage2 from "../../../../graphql/query_coGetPackage2";
import query_sfFindPackageReceive from "../../../../graphql/query_sfFindPackageReceive";
import query_sme_catalog_product_variant2 from "../../../../graphql/query_sme_catalog_product_variant2";
import { SOURCE } from "../source";

const ProcessOrderReturn = () => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const { setBreadcrumbs } = useSubheader();
  const inputRefScan = useRef();
  const inputRefSearch = useRef();
  const clearAllInputValue = () => {
    inputRefScan.current.clearValue();
    inputRefSearch.current.clearValue();
  };
  const [queries, setQueries] = useState([]);
  useLayoutEffect(() => {
    setBreadcrumbs([{ title: formatMessage({ defaultMessage: "Xử lý đơn trả hàng" }) }, { title: formatMessage({ defaultMessage: "Xử lý hàng loạt" }) }]);
  }, []);

  const { data: dataWarehouse } = useQuery(query_sme_catalog_stores, {
    fetchPolicy: "cache-and-network",
  });

  const [validateSchema, setValidateSchema] = useState(null);
  const [values, setValues] = useState(null);
  const [states, updateState] = useReducer((prev, next) => {
    return { ...prev, ...next };
  },
    {
      warehouse: null,
      // typeOptionScan: "tracking_number",
      typeOptionSearch: "tracking_number",
      scanInputValue: "",
      modalUpload: false,
      modalNote: false,
      modalConfirm: false,
      modalEditNote: false,
      modalConfirmDelete: false,
      modalConfirmImport: false,
      modalNotification: false,
      dataScaned: [],
      resultUploadFile: null,
      key: null,
      dataNote: [],
      dataCombo: null,
      resultImportWarehouse: null,
    }
  );

  useMemo(() => {
    const idDefault = dataWarehouse?.smeWarehouse?.data?.find(wh => wh?.is_default)?.id;
    updateState({ warehouse: idDefault });
  }, [dataWarehouse]);

  const [initialForm, setInitialForm] = useState({ import_form_type: 2, });

  const { loading: loadingScanKey, refetch } = useQuery(query_sfFindPackageReceive, {
    variables: {
      keyword: states.scanInputValue
    },
    skip: !states.scanInputValue,
    onCompleted: async (data) => {
      const object_ref_id = data?.sfFindPackageReceive?.object_ref_id;
      const object_tracking_number = data?.sfFindPackageReceive?.object_tracking_number;
      const object_type = data?.sfFindPackageReceive?.object_type;
      const variables = {
        q: "",
        search_type: "",
        context: "warehouse_import"
      }
      if (object_type == 3) {
        // đơn hoàn
        if (!!object_ref_id) {
          variables.q = object_ref_id
          variables.search_type = "ref_return_id"
        }
        else if (!!object_tracking_number) {
          variables.q = object_tracking_number
          variables.search_type = "tracking_number"
        }
        if (!!variables.q) {
          const { data } = await getReturnOrder({ variables, fetchPolicy: "cache-and-network" });
          const isSuccess = data?.coGetReturnOrder?.success;
          const _returnOrder = data?.coGetReturnOrder?.data
          const _message = data?.coGetReturnOrder?.message
          const checkDataexist = states.dataScaned.find((item) => item.other.id == _returnOrder?.id);
          if (checkDataexist) {
            updateState({ scanInputValue: "" });
            addToast(formatMessage({ defaultMessage: "Đơn hoàn đã có trong bảng" }), { appearance: "error" });
            return;
          }
          if (_returnOrder && !!isSuccess) {
            const groupData = await handleDataOrderReturn(_returnOrder)
            if (!!groupData) {
              updateState({
                scanInputValue: "",
                dataScaned: [groupData, ...states.dataScaned],
              });
              addToast(formatMessage({ defaultMessage: "Thêm vào bảng thành công" }), { appearance: "success" });
            }
          }
          else {
            if (!_returnOrder && states.scanInputValue) {
              updateState({ scanInputValue: "" });
              addToast(_message || "", { appearance: "error" });
            }
          }
          return;
        }
      }
      else if (object_type == 2 || object_type == 1) {
        // đơn huỷ bất thường
        if (!!object_ref_id) {
          variables.q = object_ref_id
          variables.search_type = "ref_order_id"
        }
        else if (!!object_tracking_number) {
          variables.q = object_tracking_number
          variables.search_type = "tracking_number"
        }
        if (!!variables.q) {
          const { data } = await getOrderReturnFail({ variables, fetchPolicy: "cache-and-network" });
          const isSuccess = data?.coGetPackage?.success;
          const _failOrders = data?.coGetPackage?.data
          const _message = data?.coGetPackage?.message
          const checkDataexist = states.dataScaned.find((item) => item.other.id == _failOrders?.order.id);
          if (checkDataexist) {
            addToast(formatMessage({ defaultMessage: "Đơn hàng đã có trong bảng" }), { appearance: "error" });
            updateState({ scanInputValue: "" });
            return;
          }
          if (_failOrders && !!isSuccess) {
            const groupData = await handleDataOrderReturnFail(_failOrders)
            if (!!groupData) {
              updateState({
                scanInputValue: "",
                dataScaned: [groupData, ...states.dataScaned],
                firstItemId: _failOrders?.order?.id
              });
              addToast(formatMessage({ defaultMessage: "Thêm vào bảng thành công" }), { appearance: "success" });
            }
          } else {
            if (!_failOrders && states.scanInputValue) {
              addToast(_message || "", { appearance: "error", });
              updateState({ scanInputValue: "" });
            }
          }
          return;
        }
      }
      addToast(formatMessage({ defaultMessage: "Không tìm thấy thông tin đơn hàng" }), { appearance: "error" })
    }
  })

  const [getOrderReturnFail, { loading: loadingPackage }] = useLazyQuery(query_coGetPackage2);
  const [getReturnOrder, { loading: loadingScan }] = useLazyQuery(query_coGetReturnOrder);

  const queryGetProductVariant = async (ids) => {
    if (!ids?.length) return null;

    const { data } = await client.query({
      query: query_sme_catalog_product_variant2,
      variables: {
        where: {
          id: { _in: Array.from(new Set(ids)) },
        },
      },
      fetchPolicy: "network-only",
    });
    return data?.sme_catalog_product_variant || null;
  };

  const [listPass, idItemOrder] = useMemo(() => {
    const _listPass = states.resultUploadFile?.coValidateExcelImportWarehouse?.list_pass || [];
    const _idItemOrder = _listPass?.map((list) => {
      const _order = list?.object_data; // Order
      if (list?.type_return == TYPE_RETURN_ORDER) {
        const returnOrderUpload = _order?.returnOrder
        const _ = returnOrderUpload?.returnOrderItems?.map((_item_return) => {
          let ids = [];
          if (_item_return?.orderItem?.is_combo) {
            const sme_variant_id_combo = _item_return?.orderItem.comboItems?.map((combo) => combo.sme_variant_id);
            sme_variant_id_combo.push(_item_return?.orderItem.sme_variant_id);
            ids = [...ids, ...sme_variant_id_combo];
          } else {
            ids = [...ids, _item_return?.orderItem.sme_variant_id];
          }
          return ids;
        }).flat(2);
        return _
      }
      else if (list?.type_return == TYPE_RETURN_ORDER_FAIL) {
        const getLogistics = _order.logisticsPackages
        const _ = getLogistics?.map((it) => {
          return it?.orderItems?.map((_item_fail) => {
            let ids = [];
            if (_item_fail?.is_combo) {
              const sme_variant_id_combo = _item_fail?.comboItems?.map((combo) => combo.sme_variant_id);
              sme_variant_id_combo.push(_item_fail?.sme_variant_id);
              ids = [...ids, ...sme_variant_id_combo];
            } else {
              ids = [...ids, _item_fail?.sme_variant_id];
            }
            return ids;
          });
        }).flat(2)
        return _
      }
      return []
    })?.flat();
    return [_listPass, _idItemOrder]
  }, [states.resultUploadFile?.coValidateExcelImportWarehouse?.list_pass])

  useMemo(async () => {
    // không gộp chung với useMemo bên trên được vì async sẽ khiến cho return value là Promise
    const getProduct = await queryGetProductVariant(idItemOrder || "");
    setQueries(getProduct);
  }, [idItemOrder]);

  const addOrderFromFileToList = useCallback(async () => {
    try {
      if (queries) {
        const dataUpload = await Promise.all(listPass?.map(async (list) => {
          const _order = list?.object_data; // Order
          if (list?.type_return == TYPE_RETURN_ORDER) {
            const _item = _order?.returnOrder;
            const groupData = await handleDataOrderReturn(_item)
            // const products = _item?.returnOrderItems.map((__item) => {
            //   let sme_variant;
            //   const existQuery = queries?.find((q) => q.id == __item.orderItem.sme_variant_id);
            //   const { combo_items, ...rest } = existQuery;
            //   if (!!__item?.orderItem?.is_combo) {
            //     sme_variant = {
            //       sme_combo_variant_id: __item.orderItem.sme_variant_id,
            //       data_combo: combo_items,
            //       ...rest,
            //       combo_items: __item?.orderItem?.comboItems?.map((combo) => {
            //         const findedComboItem = queries.find((q) => q.id == combo.sme_variant_id);
            //         return {
            //           ...combo,
            //           ...findedComboItem,
            //         };
            //       }),
            //     };
            //   } else {
            //     sme_variant = { ...existQuery };
            //   }
            //   return {
            //     sme_variant_product: sme_variant,
            //     sc_variant_product: __item,
            //   };
            // });
            // const groupData = {
            //   other: {
            //     connector_channel_code: _item?.connector_channel_code,
            //     fulfillment_provider_type: _item?.order.fulfillment_provider_type,
            //     id: _item?.id,
            //     order_id: _item?.order_id,
            //     ref_id: _item?.order?.ref_id,
            //     ref_return_id: _item?.ref_return_id,
            //     ref_store_id: _item?.order.ref_store_id,
            //     return_type: _item?.return_type,
            //     store_id: _item?.store_id,
            //     tracking_number: _item?.tracking_number,
            //     order_tracking_number: _item?.logisticsPackages?.[0]?.tracking_number,
            //   },
            //   products: products,
            //   isManual: _item?.order.source == SOURCE.MANUAL,
            //   type_return: TYPE_RETURN_ORDER
            // };
            return groupData
          }
          else if (list?.type_return == TYPE_RETURN_ORDER_FAIL) {
            const getLogistics = _order?.logisticsPackages;
            const _orderUpload = await Promise.all(getLogistics.map(async (_item, i) => {
              const groupData = await handleDataOrderReturnFail(_item)
              // let other = {};
              // const products = _item?.orderItems?.map((__item) => {
              //   let sme_variant;
              //   const findQuery = queries.find((q) => q.id == __item.sme_variant_id);
              //   const { combo_items, ...rest } = findQuery;
              //   if (!!__item?.is_combo) {
              //     sme_variant = {
              //       sme_combo_variant_id: __item.sme_variant_id,
              //       ...rest,
              //       data_combo: combo_items,
              //       combo_items: __item?.comboItems?.map((combo) => {
              //         const findedComboItem = queries.find((q) => q.id == combo.sme_variant_id);
              //         return {
              //           ...combo,
              //           ...findedComboItem,
              //         };
              //       }),
              //     };
              //   } else {
              //     sme_variant = { ...findQuery };
              //   }
              //   other["id"] = _item?.orderItems?.[0]?.order_id;
              //   other["tracking_number"] = _item?.tracking_number;
              //   other["ref_order_id"] = _item?.ref_order_id;
              //   other["store_id"] = _item?.store_id;
              //   other["ref_store_id"] = _item?.order.ref_store_id
              //   other["source"] = _item?.order?.source;
              //   other["fulfillment_provider_type"] = _item?.order?.fulfillment_provider_type;
              //   other["connector_channel_code"] = _item?.connector_channel_code;
              //   return {
              //     sme_variant_product: sme_variant,
              //     sc_variant_product: __item,
              //   };
              // });
              // const groupData = { other, products: products, type_return: TYPE_RETURN_ORDER_FAIL, };
              return groupData;
            }));
            return _orderUpload
          }
        }));
        updateState({ dataScaned: [...dataUpload?.flat()] });
      }
    } catch (err) { console.log('_addOrderFromFileToList', err); }
  }, [queries, listPass]);

  const handleDataOrderReturn = async (_returnOrder) => {
    try {
      const _itemsReturn = _returnOrder?.returnOrderItems;
      const orderItems = (_returnOrder?.order?.orderItems || [])?.
        filter(oi => !_itemsReturn?.some(ri => ri?.orderItem?.id == oi?.id))?.
        map(_ => ({ orderItem: _, in_order: true, id: _?.id, quantity_purchased: _?.quantity_purchased, return_quantity: 0 }))

      const _orderItemsReturn = [..._itemsReturn, ...orderItems]
      const _totalVariants = _orderItemsReturn?.map((_item) => {
        let ids = [];
        if (_item?.orderItem?.is_combo) {
          const sme_variant_id_combo = _item?.orderItem.comboItems?.map(
            (combo) => combo.sme_variant_id
          );
          sme_variant_id_combo.push(_item?.orderItem.sme_variant_id);
          ids = [...ids, ...sme_variant_id_combo];
        } else {
          ids = [...ids, _item?.orderItem.sme_variant_id];
        }
        return ids;
      });

      // if (_returnOrder && !!isSuccess) {
      // const checkDataexist = states.dataScaned.find((item) => item.other.id == _returnOrder?.id);
      // if (checkDataexist) {
      //   updateState({ scanInputValue: "" });
      //   addToast(formatMessage({ defaultMessage: "Đơn hoàn đã có trong bảng" }), { appearance: "error" });
      //   return;
      // }
      const queriesGetProductVariant = await queryGetProductVariant(_totalVariants?.flat() || "");
      const products = _orderItemsReturn.map((__item) => {
        let sme_variant;
        const existQuery = queriesGetProductVariant.find((q) => q.id == __item.orderItem.sme_variant_id);
        const { combo_items, ...rest } = existQuery;
        if (!!__item?.orderItem?.is_combo) {
          sme_variant = {
            sme_combo_variant_id: __item?.orderItem?.sme_variant_id,
            data_combo: combo_items,
            ...rest,
            combo_items: __item?.orderItem?.comboItems?.map((combo) => {
              const findedComboItem = queriesGetProductVariant.find((q) => q.id == combo.sme_variant_id);
              return {
                ...combo,
                ...findedComboItem,
              };
            }),
          };
        } else {
          sme_variant = { ...existQuery };
        }
        return {
          sme_variant_product: sme_variant,
          sc_variant_product: __item,
        };
      });
      const groupData = {
        type_return: TYPE_RETURN_ORDER,
        other: {
          connector_channel_code: _returnOrder?.connector_channel_code,
          fulfillment_provider_type: _returnOrder?.order.fulfillment_provider_type,
          id: _returnOrder.id,
          order_id: _returnOrder?.order_id,
          ref_id: _returnOrder?.order.ref_id,
          ref_return_id: _returnOrder?.ref_return_id,
          ref_store_id: _returnOrder?.order.ref_store_id,
          return_type: _returnOrder?.return_type,
          store_id: _returnOrder?.store_id,
          tracking_number: _returnOrder?.tracking_number,
          order_tracking_number: _returnOrder?.logisticsPackages?.[0]?.tracking_number,
          // mã đơn hàng
          // mã vận đơn
        },
        isManual: _returnOrder?.order.source == SOURCE.MANUAL,
        products: products,
      };
      return groupData
      // updateState({
      //   scanInputValue: "",
      //   dataScaned: [groupData, ...states.dataScaned],
      // });
      // addToast(formatMessage({ defaultMessage: "Thêm vào bảng thành công" }), { appearance: "success" });
      // } else {
      //   if (!_returnOrder && states.scanInputValue) {
      //     updateState({ scanInputValue: "" });
      //     addToast(message || "", { appearance: "error" });
      //   }
      // }
    } catch (err) {
      console.log('_handleDataOrderReturn', err)
      return null
    }
  }

  const handleDataOrderReturnFail = async (_failOrders) => {
    try {
      const orderItemFails = _failOrders?.orderItems;
      const totalVariants = orderItemFails?.map((_item) => {
        let ids = [];
        if (_item?.is_combo) {
          const sme_variant_id_combo = _item.comboItems?.map((combo) => combo.sme_variant_id);
          sme_variant_id_combo.push(_item?.sme_variant_id);
          ids = [...ids, ...sme_variant_id_combo];
        } else {
          ids = [...ids, _item?.sme_variant_id];
        }
        return ids;
      });
      // if (_failOrders && !!isSuccess) {
      // const checkDataexist = states.dataScaned.find((item) => item.other.id == _failOrders?.order.id);
      // if (checkDataexist) {
      //   addToast(formatMessage({ defaultMessage: "Đơn hàng đã có trong bảng" }), { appearance: "error" });
      //   updateState({ scanInputValue: "" });
      //   return;
      // }
      const _queries = await queryGetProductVariant(totalVariants?.flat() || "");
      const products = orderItemFails.map((__item) => {
        let sme_variant;
        const findQuery = _queries.find((q) => q.id == __item.sme_variant_id);
        const { combo_items, ...rest } = findQuery;
        if (!!__item?.is_combo) {
          sme_variant = {
            sme_combo_variant_id: __item.sme_variant_id,
            ...rest,
            data_combo: combo_items,
            combo_items: __item?.comboItems?.map((combo) => {
              const findedComboItem = _queries.find((q) => q.id == combo.sme_variant_id);
              return {
                ...combo,
                ...findedComboItem,
              };
            }),
          };
        } else {
          sme_variant = { ...findQuery };
        }
        return {
          sme_variant_product: sme_variant,
          sc_variant_product: __item,
        };
      });

      const groupData = {
        type_return: TYPE_RETURN_ORDER_FAIL,
        other: {
          connector_channel_code: _failOrders?.order.connector_channel_code,
          fulfillment_provider_type: _failOrders?.order?.fulfillment_provider_type,
          id: _failOrders?.order?.id,
          ref_order_id: _failOrders?.ref_order_id,
          ref_store_id: _failOrders?.order.ref_store_id,
          source: _failOrders?.order?.source,
          store_id: _failOrders?.store_id,
          tracking_number: _failOrders?.tracking_number,
        },
        products: products,
      };
      return groupData
      // updateState({ scanInputValue: "" });
      // updateState({ dataScaned: [groupData, ...states.dataScaned] });
      // updateState({ firstItemId: _failOrders?.order?.id });
      // addToast(formatMessage({ defaultMessage: "Thêm vào bảng thành công" }), { appearance: "success" });
      // } else {
      //   if (!_failOrders && states.scanInputValue) {
      //     addToast(_message || "", { appearance: "error", });
      //     updateState({ scanInputValue: "" });
      //   }
      // }
    } catch (err) {
      console.log("handleDataOrderReturnFail", err);
      return null
    }
  }

  useMemo(() => {
    let schema = [];
    let initValues = [];
    (states?.dataScaned || []).forEach((state, idx) => {
      if (state.type_return == TYPE_RETURN_ORDER) {
        (state?.products || []).forEach((item, index) => {
          const in_order = item?.sc_variant_product?.in_order;
          if (!!item?.sc_variant_product.orderItem.is_combo) {
            (item?.sme_variant_product?.combo_items || []).forEach((_combo, indexCombo) => {
              const comboQuantity = item?.sc_variant_product?.orderItem.comboItems[indexCombo]?.purchased_quantity
              // const comboQuantity = (item?.sc_variant_product?.orderItem.comboItems[indexCombo]?.purchased_quantity / item?.sc_variant_product?.orderItem.quantity_purchased) * item?.sc_variant_product?.return_quantity;
              const listVarianCombotStatus = [{ ..._combo, product_status_name: "Mới" }, ..._combo?.status_variants]
              initValues[`${state?.other?.id}-variant-${_combo?.id}-combo-quantity-${indexCombo}-${index}`] = in_order ? comboQuantity : (item?.sc_variant_product?.orderItem.comboItems[indexCombo]?.purchased_quantity / item?.sc_variant_product?.orderItem.quantity_purchased) * item?.sc_variant_product?.return_quantity;
              initValues[`${item?.sme_variant_product.id}-variant-combo-${_combo?.id}-${state?.other?.id}-isMulti`] = false
              if (values[`${item?.sme_variant_product.id}-variant-combo-${_combo?.id}-${state?.other?.id}-isMulti`] === false) {
                initValues[`${state?.other?.id}-variant-${_combo?.id}-combo-listStatus-${indexCombo}-${index}`] = listVarianCombotStatus?.filter(item => !!item?.status)
                initValues[`${state?.other?.id}-variant-${_combo?.id}-combo-status-${indexCombo}-${index}`] = listVarianCombotStatus?.filter(item => !!item?.status)?.length > 0
                if (values['import_form_type'] == 2) {
                  schema[`${state?.other?.id}-variant-${_combo?.id}-combo-quantity-${indexCombo}-${index}`] = Yup.number()
                    .typeError(formatMessage({ defaultMessage: "Vui lòng nhập số lượng nhập kho" }))
                    .max(999999, formatMessage({ defaultMessage: "Số lượng sản phẩm phải nhỏ hơn 999.999" }))
                    .lessThan(comboQuantity + 1, formatMessage({ defaultMessage: "Không thể nhập nhiều hơn số lượng mua (tối đa: {quantity_purchased})" }, { quantity_purchased: comboQuantity }));
                }
              } else {
                (listVarianCombotStatus?.filter(item => !!item?.status) || []).forEach(status => {
                  initValues[`${state?.other?.id}-variant-${_combo?.id}-combo-quantity-${status?.id}-${indexCombo}-${index}`] = 0
                })
                // const amountImportCombo = sum(listVarianCombotStatus?.filter(item => !!item?.status)?.map(item => values[`${state?.other?.id}-variant-${_combo?.id}-combo-quantity-${item?.id}-${indexCombo}-${index}`] || 0))
                if (values['import_form_type'] == 2) {
                  schema[`${state?.other?.id}-variant-multi-combo-${item?.sme_variant_product.id}-${_combo?.id}-quantity-import`] = Yup.number()
                    .typeError(formatMessage({ defaultMessage: "Vui lòng nhập số lượng nhập kho" }))
                    .max(comboQuantity, formatMessage({ defaultMessage: "Không thể nhập nhiều hơn số lượng mua (tối đa: {quantity_purchased})" }, { quantity_purchased: comboQuantity }))
                  // .test("amountFull1", formatMessage({ defaultMessage: "Không thể nhập nhiều hơn số lượng mua (tối đa: {quantity_purchased})" }, { quantity_purchased: comboQuantity }), (value, context) => amountImportCombo <= comboQuantity)
                }
              }
            });
          } else {
            const listVariantStatus = [{ ...item?.sme_variant_product, product_status_name: 'Mới' }, ...item?.sme_variant_product?.status_variants?.filter(item => !!item?.status)]
            initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-isMulti`] = false
            initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-list-status`] = listVariantStatus;
            initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-stautus`] = listVariantStatus?.length > 0;
            const quantity_purchased = item.sc_variant_product.orderItem.quantity_purchased;

            if (values[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-isMulti`] === false) {
              initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-quantity`] = in_order ? quantity_purchased : item.sc_variant_product.return_quantity; ///////////////////////////////
              if (values['import_form_type'] == 2) {
                schema[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-quantity`] = Yup.number()
                  .typeError(formatMessage({ defaultMessage: "Vui lòng nhập số lượng nhập kho" }))
                  .max(999999, formatMessage({ defaultMessage: "Số lượng sản phẩm phải nhỏ hơn 999.999" }))
                  .lessThan(quantity_purchased + 1, formatMessage({ defaultMessage: "Không thể nhập nhiều hơn số lượng mua (tối đa: {quantity_purchased})" }, { quantity_purchased: quantity_purchased }));
                // .lessThan(item.sc_variant_product.return_quantity + 1, formatMessage({ defaultMessage: "Đã nhập quá số lượng cần nhập" }));
              }
            } else {
              (listVariantStatus || []).forEach(statusVariant => {
                initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${statusVariant?.id}-${index}-status-quantity`] = 0;
              })
              // const amount = sum((listVariantStatus || []).map(statusVariant => values[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${statusVariant?.id}-${index}-status-quantity`]))
              if (values['import_form_type'] == 2) {
                schema[`${state?.other?.id}-variant-multi-${item?.sme_variant_product.id}-import-quantity`] = Yup.number()
                  .typeError(formatMessage({ defaultMessage: "Vui lòng nhập số lượng nhập kho" }))
                  .max(quantity_purchased, formatMessage({ defaultMessage: "Không thể nhập nhiều hơn số lượng mua (tối đa: {quantity_purchased})" }, { quantity_purchased: quantity_purchased }))
                // .test("amountFull1", formatMessage({ defaultMessage: "Không thể nhập nhiều hơn số lượng mua (tối đa: {quantity_purchased})" }, { quantity_purchased: quantity_purchased }), (value, context) => amount <= quantity_purchased + 1)
              }
            }
          }
        });
      }//////////////////////////////////////////////////////////////////////////
      else if (state.type_return == TYPE_RETURN_ORDER_FAIL) {
        (state?.products || []).forEach((item, index) => {
          if (!!item?.sc_variant_product.is_combo) {
            item.sme_variant_product.combo_items.forEach((_combo, indexCombo) => {
              const comboQuantity = item?.sc_variant_product?.comboItems[indexCombo]?.purchased_quantity
              const listVarianCombotStatus = [{ ..._combo, product_status_name: "Mới" }, ..._combo?.status_variants]
              initValues[`${state?.other?.id}-variant-${_combo?.id}-combo-quantity-${indexCombo}-${index}`] = comboQuantity
              initValues[`${item?.sme_variant_product.id}-variant-combo-${_combo?.id}-${state?.other?.id}-isMulti`] = false
              if (values[`${item?.sme_variant_product.id}-variant-combo-${_combo?.id}-${state?.other?.id}-isMulti`] === false) {

                initValues[`${state?.other?.id}-variant-${_combo?.id}-combo-listStatus-${indexCombo}-${index}`] = listVarianCombotStatus?.filter(item => !!item?.status)
                initValues[`${state?.other?.id}-variant-${_combo?.id}-combo-status-${indexCombo}-${index}`] = listVarianCombotStatus?.filter(item => !!item?.status)?.length > 0

                if (values['import_form_type'] == 2) {
                  schema[`${state?.other?.id}-variant-${_combo?.id}-combo-quantity-${indexCombo}-${index}`] = Yup.number()
                    .typeError(formatMessage({ defaultMessage: "Vui lòng nhập số lượng nhập kho" }))
                    .max(999999, formatMessage({ defaultMessage: "Số lượng sản phẩm phải nhỏ hơn 999.999" }))
                    .lessThan(comboQuantity + 1, formatMessage({ defaultMessage: "Đã nhập quá số lượng cần nhập" }));
                }
              } else {
                (listVarianCombotStatus?.filter(item => !!item?.status) || []).forEach(status => {
                  initValues[`${state?.other?.id}-variant-${_combo?.id}-combo-quantity-${status?.id}-${indexCombo}-${index}`] = 0
                })
                const amountImportCombo = sum(listVarianCombotStatus?.filter(item => !!item?.status)?.map(item => values[`${state?.other?.id}-variant-${_combo?.id}-combo-quantity-${item?.id}-${indexCombo}-${index}`] || 0))
                if (values['import_form_type'] == 2) {
                  schema[`${state?.other?.id}-variant-multi-combo-${item?.sme_variant_product.id}-${_combo?.id}-quantity-import`] = Yup.number()
                    .typeError(formatMessage({ defaultMessage: "Vui lòng nhập số lượng nhập kho" }))
                    .test("amountFull1", formatMessage({ defaultMessage: "Đã nhập quá số lượng cần nhập" }), (value, context) => amountImportCombo <= comboQuantity)
                }
              }
            });
          } else {
            const listVariantStatus = [{ ...item?.sme_variant_product, product_status_name: 'Mới' }, ...item?.sme_variant_product?.status_variants?.filter(item => !!item?.status)]
            initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-isMulti`] = false
            initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-list-status`] = listVariantStatus;
            initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-stautus`] = listVariantStatus?.length > 0;
            if (values[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-isMulti`] === false) {
              initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-quantity`] = item.sc_variant_product.quantity_purchased; //////////////////////
              if (values['import_form_type'] == 2) {
                schema[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${index}-quantity`] = Yup.number()
                  .typeError(formatMessage({ defaultMessage: "Vui lòng nhập số lượng nhập kho" }))
                  .max(999999, formatMessage({ defaultMessage: "Số lượng sản phẩm phải nhỏ hơn 999.999" }))
                  .lessThan(item.sc_variant_product.quantity_purchased + 1, formatMessage({ defaultMessage: "Đã nhập quá số lượng cần nhập" }));
              }
            } else {
              (listVariantStatus || []).forEach(statusVariant => {
                initValues[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${statusVariant?.id}-${index}-status-quantity`] = 0;
              })
              const amount = sum((listVariantStatus || []).map(statusVariant => values[`${state?.other?.id}-variant-${item?.sme_variant_product.id}-${statusVariant?.id}-${index}-status-quantity`]))
              if (values['import_form_type'] == 2) {
                schema[`${state?.other?.id}-variant-multi-${item?.sme_variant_product.id}-import-quantity`] = Yup.number()
                  .typeError(formatMessage({ defaultMessage: "Vui lòng nhập số lượng nhập kho" }))
                  .test("amountFull1", formatMessage({ defaultMessage: "Đã nhập quá số lượng cần nhập" }), (value, context) => amount <= item.sc_variant_product.quantity_purchased)
              }
            }
          }
        })
      }
    })
    setValidateSchema(Yup.object().shape(schema));
    setInitialForm((prev) => ({
      ...prev,
      ...initValues,
      ...values
    }));
  }, [states.dataScaned.length, values])

  const clearForm = () => {
    if (!states.modalConfirmImport && !states.modalNotification) {
      updateState({ modalConfirm: true });
    }
  };
  const bulkImportWarehouse = () => {
    if (!states.dataScaned.length && !states.modalConfirm && !states.modalConfirmImport) {
      updateState({ modalNotification: true });
      return;
    }
    if (!states.modalConfirm) {
      updateState({ modalConfirmImport: true });
    }
  };
  useOnKeyPress(clearForm, "F3");
  useOnKeyPress(bulkImportWarehouse, "F1");
  const [coMultipleImportWarehouse, { loading: loadingImport }] = useMutation(mutate_coMultipleImportWarehouse, { awaitRefetchQueries: true });
  const [typeImport, setTypeImport] = useState(null);
  useMemo(() => {
    if (typeImport) {
      let initValues = [];
      if (states?.dataScaned) {
        states.dataScaned.forEach((__item) => {
          if (__item?.type_return == TYPE_RETURN_ORDER) {
            const returnItem = __item?.products;
            returnItem.forEach((product, indexVariant) => {
              const isCombo = product.sc_variant_product.orderItem.is_combo;
              const comboItems = product.sme_variant_product.combo_items;
              if (!!isCombo) {
                comboItems.forEach((__comboItem, indexCombo) => {
                  initValues[`${__item.other.id}-variant-${__comboItem?.id}-combo-quantity-${indexCombo}-${indexVariant}`] = typeImport == 1
                    ? 0 : (product?.sc_variant_product?.orderItem.comboItems[indexCombo]?.purchased_quantity / product?.sc_variant_product?.orderItem.quantity_purchased) * product?.sc_variant_product?.return_quantity;
                });
              } else {
                initValues[`${__item.other.id}-variant-${product.sme_variant_product.id}-${indexVariant}-quantity`] = typeImport == 1 ? 0 : product.sc_variant_product.return_quantity;
              }
            });
          }
          else if (__item?.type_return == TYPE_RETURN_ORDER_FAIL) {
            const orderFails = __item?.products;
            orderFails.forEach((product, indexVariant) => {
              const isCombo = product.sc_variant_product.is_combo;
              const comboItems = product.sme_variant_product.combo_items;
              if (!!isCombo) {
                comboItems.forEach((__comboItem, indexCombo) => {
                  initValues[`${__item.other.id}-variant-${__comboItem?.id}-combo-quantity-${indexCombo}-${indexVariant}`] = typeImport == 1 ? 0 : product?.sc_variant_product?.comboItems[indexCombo]?.purchased_quantity;
                });
              } else {
                initValues[`${__item.other.id}-variant-${product.sme_variant_product.id}-${indexVariant}-quantity`] = typeImport == 1 ? 0 : product.sc_variant_product.quantity_purchased;
              }
            });
          }
        });
        setInitialForm((prev) => ({
          ...prev,
          import_form_type: typeImport,
          ...initValues,
        }));
      }
    }
  }, [typeImport]);

  return (
    <>
      <Helmet
        titleTemplate={formatMessage({ defaultMessage: `Xử lý hàng loạt {key}` }, { key: " - UpS" })}
        defaultTitle={formatMessage({ defaultMessage: `Xử lý hàng loạt {key}` }, { key: " - UpS" })}
      >
        <meta name="description" content={formatMessage({ defaultMessage: `Xử lý hàng loạt {key}` }, { key: " - UpS" })} />
      </Helmet>
      <ExitPrompt />
      <RouterPrompt
        when={states.dataScaned.length}
        title={formatMessage({ defaultMessage: "Mọi thông tin của bạn trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?", })}
        cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
        okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
        onOK={() => true}
        onCancel={() => false}
      />
      <div>
        <Formik
          initialValues={initialForm}
          onSubmit={async (values) => {
            const dataScaned1 = states.dataScaned?.filter(__ => __?.type_return == TYPE_RETURN_ORDER)
            const dataScaned2 = states.dataScaned?.filter(__ => __?.type_return == TYPE_RETURN_ORDER_FAIL)
            const listObjImport1 = dataScaned1?.map((__data, index) => {
              let list = {
                return_obj_id: __data.other.id,
                obj_tracking_number: __data.other.tracking_number,
                type_return: TYPE_RETURN_ORDER,
              };
              const findDataNote = states?.dataNote?.find((__note) => __note.key == __data.other.id);
              list["import_note"] = findDataNote?.note || "";
              list["import_images"] = findDataNote?.links?.map(link => link?.source) || [];
              list["import_videos"] = findDataNote?.videosLink?.map(link => link?.source) || [];
              list["link_video"] = findDataNote?.urlVideo
              const importItems = __data?.products.map(
                (product, indexVariant) => {
                  const isCombo = product.sc_variant_product.orderItem.is_combo;
                  const comboItems = product.sme_variant_product.combo_items;
                  if (!!isCombo) {
                    const comboVariants = comboItems.map((__comboItem, indexCombo) => {
                      const isMultiStatusCombo = values[`${product?.sme_variant_product.id}-variant-combo-${__comboItem?.id}-${__data?.other?.id}-isMulti`]

                      const listStatusCombo = values[`${__data?.other?.id}-variant-${__comboItem?.id}-combo-listStatus-${indexCombo}-${indexVariant}`]
                      if (isMultiStatusCombo && listStatusCombo?.length) {
                        const status_lon_hon_0 = listStatusCombo?.filter(status => !!values[`${__data?.other?.id}-variant-${__comboItem?.id}-combo-quantity-${status?.id}-${indexCombo}-${indexVariant}`])

                        return status_lon_hon_0?.map(item => ({
                          sme_combo_variant_id: product?.sme_variant_product?.sme_combo_variant_id,
                          import_quantity: values[`${__data?.other?.id}-variant-${__comboItem?.id}-combo-quantity-${item?.id}-${indexCombo}-${indexVariant}`],
                          return_item_id: product.sc_variant_product.id,
                          sme_variant_id: item?.id,
                          order_item_transaction_id: __comboItem?.order_item_transaction_id,
                          sc_variant_id: product.sc_variant_product.orderItem.sc_variant_id,
                          return_quantity: (product?.sc_variant_product?.orderItem.comboItems[indexCombo]?.purchased_quantity / product?.sc_variant_product?.orderItem.quantity_purchased) * product?.sc_variant_product?.return_quantity,
                        }))
                      } else {
                        return {
                          sme_combo_variant_id: product?.sme_variant_product?.sme_combo_variant_id,
                          import_quantity: values[`${__data.other.id}-variant-${__comboItem?.id}-combo-quantity-${indexCombo}-${indexVariant}`],
                          return_item_id: product.sc_variant_product.id,
                          order_item_transaction_id: __comboItem?.order_item_transaction_id,
                          sme_variant_id: values[`current-combo-${__data.other.id}-variant-status-${__comboItem?.id}`] || __comboItem?.id,
                          sc_variant_id: product.sc_variant_product.orderItem.sc_variant_id,
                          return_quantity: (product?.sc_variant_product?.orderItem.comboItems[indexCombo]?.purchased_quantity / product?.sc_variant_product?.orderItem.quantity_purchased) * product?.sc_variant_product?.return_quantity,
                        };
                      }

                    });
                    return flatten(comboVariants)
                  } else {
                    const isMultiStatus = values[`${__data?.other?.id}-variant-${product?.sme_variant_product.id}-${indexVariant}-isMulti`]
                    const listStatus = values[`${__data?.other?.id}-variant-${product?.sme_variant_product.id}-${indexVariant}-list-status`]
                    let itemNotCombo = {}
                    if (isMultiStatus && listStatus?.length) {
                      const variant_greater_than_0 = listStatus?.filter(item => !!values[`${__data?.other?.id}-variant-${product?.sme_variant_product.id}-${item?.id}-${indexVariant}-status-quantity`])
                      return variant_greater_than_0?.map(status => ({
                        import_quantity: values[`${__data?.other?.id}-variant-${product?.sme_variant_product?.id}-${status?.id}-${indexVariant}-status-quantity`],
                        return_item_id: product.sc_variant_product.id,
                        sme_variant_id: status?.id,
                        sc_variant_id: product.sc_variant_product.orderItem.sc_variant_id,
                        order_item_transaction_id: product?.sc_variant_product?.orderItem?.order_item_transaction_id,
                        return_quantity: product.sc_variant_product.return_quantity,
                      }))
                    } else {
                      itemNotCombo = {
                        import_quantity: values[`${__data.other.id}-variant-${product.sme_variant_product.id}-${indexVariant}-quantity`],
                        return_item_id: product.sc_variant_product.id,
                        order_item_transaction_id: product?.sc_variant_product?.orderItem?.order_item_transaction_id,
                        sme_variant_id: values[`${__data.other.id}-current-variant-status-${product?.sme_variant_product?.id}`] || product.sc_variant_product.orderItem.sme_variant_id,
                        sc_variant_id: product.sc_variant_product.orderItem.sc_variant_id,
                        return_quantity: product.sc_variant_product.return_quantity,
                      };
                    }
                    return itemNotCombo
                  }
                }
              );
              list["import_items"] = [...importItems].flat();
              return list;
            });

            const listObjImport2 = dataScaned2?.map((__data, index) => {
              let list = {
                return_obj_id: __data.other.id,
                obj_tracking_number: __data.other.tracking_number,
                type_return: TYPE_RETURN_ORDER_FAIL,
              };
              const findDataNote = states?.dataNote?.find((__note) => __note.key == __data.other.id);
              list["import_note"] = findDataNote?.note || "";
              list["import_images"] = findDataNote?.links?.map(link => link?.source) || [];
              list["link_video"] = findDataNote?.urlVideo || '';

              list["import_videos"] = findDataNote?.videosLink?.map(link => link?.source) || [];
              const importItems = __data?.products.map(
                (product, indexVariant) => {
                  const isCombo = product.sc_variant_product.is_combo;
                  const comboItems = product.sme_variant_product.combo_items;
                  if (!!isCombo) {
                    const comboVariants = comboItems.map((__comboItem, indexCombo) => {
                      const isMultiStatusCombo = values[`${product?.sme_variant_product.id}-variant-combo-${__comboItem?.id}-${__data?.other?.id}-isMulti`]

                      const listStatusCombo = values[`${__data?.other?.id}-variant-${__comboItem?.id}-combo-listStatus-${indexCombo}-${indexVariant}`]
                      if (isMultiStatusCombo && listStatusCombo?.length) {
                        const status_lon_hon_0 = listStatusCombo?.filter(status => !!values[`${__data?.other?.id}-variant-${__comboItem?.id}-combo-quantity-${status?.id}-${indexCombo}-${indexVariant}`])

                        return status_lon_hon_0?.map(item => ({
                          sme_combo_variant_id: product?.sme_variant_product?.sme_combo_variant_id,
                          import_quantity: values[`${__data?.other?.id}-variant-${__comboItem?.id}-combo-quantity-${item?.id}-${indexCombo}-${indexVariant}`],
                          return_item_id: product.sc_variant_product.id,
                          sme_variant_id: item?.id,
                          sc_variant_id: product.sc_variant_product.sc_variant_id,
                          order_item_transaction_id: __comboItem?.order_item_transaction_id,
                          return_quantity: product?.sc_variant_product?.comboItems[indexCombo].purchased_quantity,
                        }))
                      } else {
                        return {
                          sme_combo_variant_id: product?.sme_variant_product?.sme_combo_variant_id,
                          import_quantity: values[`${__data.other.id}-variant-${__comboItem?.id}-combo-quantity-${indexCombo}-${indexVariant}`],
                          order_item_transaction_id: __comboItem?.order_item_transaction_id,
                          return_item_id: product.sc_variant_product.id,
                          sme_variant_id: values[`current-combo-${__data?.other?.id}-variant-status-${__comboItem?.id}`] || __comboItem?.id,
                          sc_variant_id: product.sc_variant_product.sc_variant_id,
                          return_quantity: product?.sc_variant_product?.comboItems[indexCombo].purchased_quantity,
                        };
                      }
                    });
                    return flatten(comboVariants)
                  } else {
                    const isMultiStatus = values[`${__data?.other?.id}-variant-${product?.sme_variant_product.id}-${indexVariant}-isMulti`]
                    const listStatus = values[`${__data?.other?.id}-variant-${product?.sme_variant_product.id}-${indexVariant}-list-status`]
                    let itemNotCombo = {}
                    if (isMultiStatus && listStatus?.length) {
                      const variant_greater_than_0 = listStatus?.filter(item => !!values[`${__data?.other?.id}-variant-${product?.sme_variant_product.id}-${item?.id}-${indexVariant}-status-quantity`])
                      return variant_greater_than_0?.map(status => ({
                        import_quantity: values[`${__data?.other?.id}-variant-${product?.sme_variant_product.id}-${status?.id}-${indexVariant}-status-quantity`],
                        return_item_id: product.sc_variant_product.id,
                        sme_variant_id: status?.id,
                        sc_variant_id: product.sc_variant_product.sc_variant_id,
                        order_item_transaction_id: product?.sc_variant_product?.order_item_transaction_id,
                        return_quantity: product.sc_variant_product.quantity_purchased,
                      }))
                    } else {
                      itemNotCombo = {
                        import_quantity: values[`${__data.other.id}-variant-${product.sme_variant_product.id}-${indexVariant}-quantity`],
                        return_item_id: product.sc_variant_product.id,
                        sme_variant_id: values[`${__data.other.id}-current-variant-status-${product?.sme_variant_product?.id}`] || product.sc_variant_product.sme_variant_id,
                        order_item_transaction_id: product?.sc_variant_product?.order_item_transaction_id,
                        sc_variant_id: product.sc_variant_product.sc_variant_id,
                        return_quantity: product.sc_variant_product.quantity_purchased,
                      };
                    }
                    return itemNotCombo
                  }
                }
              );
              list["import_items"] = [...importItems].flat();
              return list;
            });

            const dataImportWarehouse1 = {
              import_type: +values.import_form_type,
              sme_warehouse_id: states?.warehouse,
              // type_return: TYPE_RETURN_ORDER,
              list_obj_import: [...listObjImport1, ...listObjImport2],
            };

            // console.log(dataImportWarehouse1);
            // return;
            let { data: data1 } = await coMultipleImportWarehouse({ variables: dataImportWarehouse1, });

            if (!!data1?.coMultipleImportWarehouse.success) {
              updateState({ resultImportWarehouse: data1, dataScaned: [] });
            } else {
              addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra, xin vui lòng thử lại" }), { appearance: "error" });
              return;
            }
          }}
          enableReinitialize
          validationSchema={validateSchema}
        >
          {({ values, errors, setFieldValue, handleSubmit, validateForm }) => {
            setTypeImport(values.import_form_type);
            setValues(values);
            return (
              <>
                <LoadingDialog show={loadingImport} />
                <ModalDetailCombo dataCombo={states.dataCombo} onHide={() => updateState({ dataCombo: null })} />
                <ModalNotification show={states.modalNotification} updateState={updateState} />
                <ModalConfirmDeleteOrder state={states} setInitialForm={setInitialForm} updateState={updateState} show={states.modalConfirmDelete} />
                <ModalUploadFile showModal={states.modalUpload} setResultUploadFile={updateState} onHide={() => updateState({ modalUpload: false })} />
                {!!states.modalNote && (
                  <ModalNote state={states} updateState={updateState} show={states.modalNote} />
                )}
                {!!states.modalEditNote && (
                  <ModalEditNote updateState={updateState} state={states} />
                )}
                <ModalConfirmReset
                  clearAllInputValue={clearAllInputValue} values={values}
                  setFieldValue={setFieldValue} setValidateSchema={setValidateSchema}
                  updateState={updateState} show={states.modalConfirm}
                />
                <ModalConfirmImport handleSubmit={handleSubmit} updateState={updateState} show={states.modalConfirmImport} />
                {!!states.resultUploadFile && (
                  <ModalFileUploadResults addOrderFromFileToList={addOrderFromFileToList} onHide={() => updateState({ resultUploadFile: null })} resultUploadFile={states.resultUploadFile} />
                )}
                {states.resultImportWarehouse && (
                  <ModalImportResult onHide={() => updateState({ resultImportWarehouse: null })} resultImportWarehouse={states.resultImportWarehouse} />
                )}

                <InfoProcess
                  ref={inputRefScan}
                  dataWarehouse={dataWarehouse}
                  loadingScan={loadingScan || loadingScanKey || loadingPackage}
                  values={values}
                  state={states}
                  refetchScan={refetch}
                  updateState={updateState}
                />
                <OrderListProcess
                  values={values}
                  ref={inputRefSearch}
                  state={states}
                  loadingScan={loadingScan || loadingScanKey || loadingPackage}
                  updateState={updateState}
                />

                <div className="d-flex justify-content-end position-fixed bottom-0 right-0 w-100 bg-white" style={{ zIndex: 99999999, boxShadow: "rgba(100, 100, 111, 0.2) 0px 7px 29px 0px", padding: "15px", }}>
                  <div className="d-flex align-items-center">
                    <button
                      type="button" className="btn btn-secondary mr-6"
                      style={{ background: "#6C757D", border: "#6C757D", fontWeight: "bold", width: "max-content", color: "white", }}
                      onClick={clearForm}
                    >
                      {formatMessage({ defaultMessage: "XOÁ VÀ QUÉT TIẾP (F3)", })}
                    </button>
                    <button
                      type="submit"
                      className="text-white btn btn-primary btn-elevate mr-6"
                      style={{ width: "max-content", fontWeight: "bold", }}
                      onClick={async () => {
                        let error = await validateForm(values)
                        console.log('error', error, values['import_form_type'])
                        if (Object.values(error).length != 0) {
                          handleSubmit();
                          return;
                        };

                        bulkImportWarehouse()
                      }}
                      disabled={!states.dataScaned.length}
                    >
                      {formatMessage({ defaultMessage: "XÁC NHẬN (F1)" })}
                    </button>
                  </div>
                </div>
              </>
            );
          }}
        </Formik>
      </div>
      <Card>
        <div
          id="kt_scrolltop1"
          className="scrolltop"
          style={{ bottom: 80 }}
          onClick={() => {
            window.scrollTo({
              letf: 0,
              top: document.body.scrollHeight,
              behavior: "smooth",
            });
          }}
        >
          <span className="svg-icon">
            <SVG
              src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")}
              title={" "}
            ></SVG>
          </span>{" "}
        </div>
      </Card>
    </>
  );
};

export default ProcessOrderReturn;
