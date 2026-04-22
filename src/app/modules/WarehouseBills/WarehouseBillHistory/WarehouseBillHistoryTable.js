import React, {
  memo,
  useMemo,
  useState,
  useEffect,
} from "react";
import { useQuery } from "@apollo/client";
import client from '../../../../apollo';
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { ACTOR_HISTORY_TRANSACTION, TAB_HISTORY_STATUS, TYPE_HISTORY_TRANSACTION } from "../WarehouseBillsUIHelper";
import ModalCombo from "../../Products/products-list/dialog/ModalCombo";
import WarehouseBillHistoryCount from "./WarehouseBillHistoryCount";
import _ from "lodash";
import { useIntl } from "react-intl";
import query_warehouseInventoryHistories from '../../../../graphql/query_warehouseInventoryHistories'
import dayjs from "dayjs";
import { TableBasic } from "../../../../ui/common/TableBasic";
import Card from "../../../../ui/common/Card";
import Tab from "../../../../ui/common/Tab";
import Pagination from "../../../../ui/common/Pagination";
import { Link } from 'react-router-dom'
import InfoProduct from "../../../../components/InfoProduct";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { formatNumberToCurrency } from "../../../../utils";
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic'
import query_warehouseInventoryHistoryDetailStores from "../../../../graphql/query_warehouseInventoryHistoryDetailStores";
import query_warehouseInventoryHistoryDetailInbound from "../../../../graphql/query_warehouseInventoryHistoryDetailInbound";
import query_warehouseInventoryTransactionList from "../../../../graphql/query_warehouseInventoryTransactionList";
import { HEADER_STICKY_TOP } from "../../../../constants";

const queryGoodsByChannel = async (variables) => {
  if (variables?.inputWarehouseInventoryHistoryDetailStores?.variantIds?.length == 0) return [];

  const { data } = await client.query({
    query: query_warehouseInventoryHistoryDetailStores,
    variables: variables,
    fetchPolicy: "network-only",
  });
  return data?.warehouseInventoryHistoryDetailStores || [];
}

const queryGoodsByInbound = async (variables) => {
  if (variables?.inputWarehouseInventoryHistoryDetailStores?.variantIds?.length == 0) return [];

  const { data } = await client.query({
    query: query_warehouseInventoryHistoryDetailInbound,
    variables: variables,
    fetchPolicy: "network-only",
  });
  return data?.warehouseInventoryHistoryDetailInbound || [];
}

const WarehouseBillHistoryTable = ({ defaultWarehouse, tabPage, whereCondition }) => {
  const { formatMessage } = useIntl();
  const params = queryString.parse(useLocation().search.slice(1, 100000));
  const history = useHistory();
  const [dataCombo, setDataCombo] = useState(null);
  const [expandChannels, setExpandChannels] = useState(false);
  const [expandImport, setExpandImport] = useState(false);
  const [dataGoodsByChannel, setDataGoodsByChannel] = useState([]);
  const [dataGoodsByInbound, setDataGoodsByInbound] = useState([]);

  const page = useMemo(() => {
    try {
      let _page = Number(params.page);
      if (!Number.isNaN(_page)) {
        return Math.max(1, _page);
      } else {
        return 1;
      }
    } catch (error) {
      return 1;
    }
  }, [params.page]);

  const limit = useMemo(() => {
    try {
      let _value = Number(params.limit);
      if (!Number.isNaN(_value)) {
        return Math.max(25, _value);
      } else {
        return 25;
      }
    } catch (error) {
      return 25;
    }
  }, [params.limit]);

  const { data, loading, error, refetch } = useQuery(
    query_warehouseInventoryTransactionList,
    {
      variables: {
        limit,
        offset: (page - 1) * limit,
        where: whereCondition,
      },
      skip: tabPage !== 'actions',
      fetchPolicy: "cache-and-network",
    }
  );

  const { data: dataStore, loading: loadingDataStore } = useQuery(query_sc_stores_basic, {
    variables: {
      context: 'order'
    },
    fetchPolicy: "cache-and-network",
  });

  let [ltCreateTime, gtCreateTime] = [
    dayjs().startOf('day').subtract(7, 'day').unix(),
    dayjs().endOf('day').subtract(1, 'day').unix(),
  ];

  const q = useMemo(
    () => {
      try {
        if (!params?.q) return ''

        return params?.q
      } catch (error) {
        return {}
      }
    }, [params?.q]
  );
  const type = useMemo(
    () => {
      try {
        if (!params?.q) return ''
        if (!params?.search_type) return 'sku'

        return params?.search_type
      } catch (error) {
        return {}
      }
    }, [params?.search_type]
  );
  const warehouse = useMemo(
    () => {
      try {
        if (!params?.warehouseId) return defaultWarehouse?.id;

        return params?.warehouseId
      } catch (error) {
        return {}
      }
    }, [params?.warehouseId, defaultWarehouse]
  );

  const warehouseType = useMemo(
    () => {
      try {
        if (!params?.warehouse_type) return 1;

        return params?.warehouse_type
      } catch (error) {
        return 1
      }
    }, [params?.warehouse_type]
  );

  const smeBrandIds = useMemo(
    () => {
      try {
        if (!params?.brands) return [];

        return params?.brands?.split(',')?.map(item => +item)
      } catch (error) {
        return []
      }
    }, [params?.brands]
  );
  let whereCondition_tab_goods = useMemo(
    () => {
      return {
        from: +params?.gt || ltCreateTime,
        to: +params?.lt || gtCreateTime,
        page: page,
        pageSize: limit,
        searchText: q,
        searchType: type,
        smeWarehouseId: +warehouse,
        warehouseType: +warehouseType || 1,
        smeBrandIds: smeBrandIds
      }
    }, [q, page, limit, type, warehouse, params?.gt, params?.lt, warehouseType, smeBrandIds]
  );
  const { data: data2, loading: loadingGoods, error: errorGoods, refetch: refetchGoods } = useQuery(
    query_warehouseInventoryHistories,
    {
      variables: {
        inputWarehouseInventoryHistories: {
          ...whereCondition_tab_goods
        }
      },
      onCompleted: async (data) => {
        const dataGoods = await queryGoodsByChannel({
          inputWarehouseInventoryHistoryDetailStores: {
            from: whereCondition_tab_goods?.from,
            to: whereCondition_tab_goods?.to,
            searchText: whereCondition_tab_goods?.searchText,
            searchType: whereCondition_tab_goods?.searchType,
            smeWarehouseId: whereCondition_tab_goods?.smeWarehouseId,
            variantIds: data?.warehouseInventoryHistories?.data?.items?.map(item => item?.variantId)
          }
        })

        const dataInbound = await queryGoodsByInbound({
          inputWarehouseInventoryHistoryDetailStores: {
            from: whereCondition_tab_goods?.from,
            to: whereCondition_tab_goods?.to,
            searchText: whereCondition_tab_goods?.searchText,
            searchType: whereCondition_tab_goods?.searchType,
            smeWarehouseId: whereCondition_tab_goods?.smeWarehouseId,
            variantIds: data?.warehouseInventoryHistories?.data?.items?.map(item => item?.variantId)
          }
        })
        console.log(dataInbound)
        setDataGoodsByChannel(dataGoods)
        setDataGoodsByInbound(dataInbound)
      },
      skip: tabPage !== 'goods',
      fetchPolicy: "cache-and-network",
    }
  );

  const totolRecordTabGoods = data2?.warehouseInventoryHistories?.data?.pagination.total
  const totalPageTabGoods = data2?.warehouseInventoryHistories?.data?.pagination.totalPage
  let totalRecord =
    data?.warehouseInventoryTransactionCount?.data || 0;
  let totalPage = Math.ceil(totalRecord / limit);

  const linkProduct = (item) => {
    if (item?.variantName) {
      return `/products/stocks/detail/${item?.variantId}`;
    } else {
      return `/products/edit/${item?.productId}`;
    }
  };

  const linkProductTabAction = (item) => {
    if (item?.is_combo == 1) {
      return `/products/edit-combo/${item?.product_id}`;
    }
    if (item?.attributes?.length > 0) {
      return `/products/stocks/detail/${item?.id}`;
    } else {
      return `/products/edit/${item?.product_id}`;
    }
  };

  const dataTableTabGoods = useMemo(() => {
    return data2?.warehouseInventoryHistories?.data?.items?.map(item => {

      return {
        sku_product: {
          sku: item?.sku,
          variantId: item?.variantId,
          productId: item?.productId,
          variantName: item?.variantName,
        },
        product: {
          logo: item?.logo,
          variantId: item?.variantId,
          productId: item?.productId,
          variantName: item?.variantName,
          name: item?.name,
        },
        before_actual: item?.before,
        before_preallocate: item?.beforePreallocate,
        amountIn: item?.amountIn,
        amountOut: item?.amountOut,
        after_actual: item?.after,
        after_preallocate: item?.afterPreallocate,
        warehouse: item?.warehouseName,
        variantUnit: item?.unit,
      }
    })
  }, [data2])

  const optionsChannel = useMemo(() => {
    return dataStore?.op_connector_channels?.map(channel => ({
      value: channel?.code,
      label: channel?.name,
      logo: channel?.logo_asset_url,
    }));
  }, [dataStore]);

  const coulumTableGoods = useMemo(() => {

    return [
      {
        title: formatMessage({ defaultMessage: 'SKU hàng hóa' }),
        dataIndex: 'sku_product',
        key: 'sku_product',
        width: 190,
        fixed: 'left',
        render: (item) => {
          return (
            <div>
              <Link style={{ color: 'black' }} to={() => linkProduct(item)} target="_blank">
                <InfoProduct sku={item?.sku} />
              </Link>
            </div>
          )
        }
      },
      {
        title: formatMessage({ defaultMessage: 'Tên hàng hóa' }),
        dataIndex: 'product',
        key: 'product',
        width: 190,
        fixed: 'left',
        render: (item) => {
          return (
            <div className="d-flex">
              <OverlayTrigger
                overlay={
                  <Tooltip title="#1234443241434">
                    <div
                      style={{
                        backgroundColor: "#F7F7FA",
                        width: 160,
                        height: 160,
                        borderRadius: 4,
                        overflow: "hidden",
                        minWidth: 160,
                      }}
                      className="mr-2"
                    >
                      <Link style={{ color: 'black' }} to={() => linkProduct(item)} target="_blank">
                        {item?.logo && (
                          <img
                            src={item?.logo}
                            style={{
                              width: 160,
                              height: 160,
                              objectFit: "contain",
                              cursor: "pointer",
                            }}
                          />
                        )}
                      </Link>
                    </div>
                  </Tooltip>
                }
              >
                <Link style={{ color: 'black' }} to={() => linkProduct(item)} target="_blank">
                  {item?.logo && (
                    <img
                      src={item?.logo}
                      style={{ width: 20, height: 20, objectFit: "contain" }}
                    />
                  )}
                </Link>
              </OverlayTrigger>
              <div className="ml-2">
                <div className="d-flex">
                  <InfoProduct
                    isSingle
                    name={item?.name}
                    url={() => linkProduct(item)}
                  />
                </div>
                {!!item?.variantName && (
                  <span className="text-secondary-custom mt-2">
                    {item?.variantName}
                  </span>
                )}
              </div>
            </div>
          )
        }
      },
      {
        title: formatMessage({ defaultMessage: 'ĐVT' }),
        dataIndex: 'variantUnit',
        key: 'variantUnit',
        align: 'left',
        width: 120,
        render: (item) => {
          return (
            <span>
              {item || '--'}
            </span>
          )
        }
      },
      {
        title: formatMessage({ defaultMessage: 'Đầu kỳ' }),
        key: 'before',
        align: 'left',
        children: [
          {
            title: formatMessage({ defaultMessage: 'Tồn thực tế' }),
            dataIndex: 'before_actual',
            key: 'before_actual',
            width: 90,
            align: 'left',
            render(item) {
              return <strong className="my-0 ml-2">
                {formatNumberToCurrency(item)}
              </strong>
            },
          },
          {
            title: formatMessage({ defaultMessage: 'Tạm ứng' }),
            dataIndex: 'before_preallocate',
            key: 'before_preallocate',
            align: 'left',
            width: 90,
            render: (item) => {
              return (
                <strong className="my-0 ml-2">
                  {formatNumberToCurrency(item)}
                </strong>
              )
            }
          },]
      },
      {
        title: <div className="d-flex justify-content-center align-items-center">
          <p className="flex-grow-1">{formatMessage({ defaultMessage: 'Nhập' })}</p>
          <p className="mt-0 cursor-pointer" onClick={() => setExpandImport(pre => !pre)}>
            {!expandImport ? <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-chevron-right" viewBox="0 0 16 16">
              <path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708" />
            </svg> :
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-chevron-left" viewBox="0 0 16 16">
                <path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0" />
              </svg>
            }
          </p>
        </div>,
        dataIndex: 'amountIn',
        key: 'amountIn',
        align: 'left',
        width: 90,
        render: (item) => {
          return (
            <strong className="my-0 ml-2">
              {formatNumberToCurrency(item)}
            </strong>
          )
        }
      },
      (expandImport
        && {
        title: <p style={{ fontWeight: '400' }}>{formatMessage({ defaultMessage: "Nhập hàng mới" })}</p>,
        dataIndex: 'new_product',
        width: 150,
        key: `new_product`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByInbound?.find(item => {
            return item?.variantId == record?.product?.variantId
          })
          return <>{variantByChannel?.amountNew || 0}</>
        },
        align: 'left',
      }),
      (expandImport
        && {
        title: <p style={{ fontWeight: '400' }}>{formatMessage({ defaultMessage: "Nhập hàng hoàn/hủy" })}</p>,
        dataIndex: 'return_product',
        width: 150,
        key: `return_product`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByInbound?.find(item => {
            return item?.variantId == record?.product?.variantId
          })
          return <>{variantByChannel?.amountReturn || 0}</>
        },
        align: 'left',
      }),
      (expandImport
        && {
        title: <p style={{ fontWeight: '400' }}>{formatMessage({ defaultMessage: "Nhập điều chỉnh" })}</p>,
        dataIndex: 'adjust_product',
        width: 150,
        key: `adjust_product`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByInbound?.find(item => {
            return item?.variantId == record?.product?.variantId
          })
          return <>{variantByChannel?.amountAdjust || 0}</>
        },
        align: 'left',
      }),
      (expandImport
        && {
        title: <p style={{ fontWeight: '400' }}>{formatMessage({ defaultMessage: "Nhập hoàn khác" })}</p>,
        dataIndex: 'manual_product',
        width: 150,
        key: `manual_product`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByInbound?.find(item => {
            return item?.variantId == record?.product?.variantId
          })
          return <>{variantByChannel?.amountManual || 0}</>
        },
        align: 'left',
      }),
      (expandImport
        && {
        title: <p style={{ fontWeight: '400' }}>{formatMessage({ defaultMessage: "Nhập hoàn POS" })}</p>,
        dataIndex: 'pos_product',
        width: 150,
        key: `pos_product`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByInbound?.find(item => {
            return item?.variantId == record?.product?.variantId
          })
          return <>{variantByChannel?.amountPos || 0}</>
        },
        align: 'left',
      }),
      {
        title:
          <div className="d-flex justify-content-center align-items-center">
            <p className="flex-grow-1">{formatMessage({ defaultMessage: 'Xuất' })}</p>
            <p className="mt-0 cursor-pointer" onClick={() => setExpandChannels(pre => !pre)}>
              {!expandChannels ? <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-chevron-right" viewBox="0 0 16 16">
                <path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708" />
              </svg> :
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-chevron-left" viewBox="0 0 16 16">
                  <path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0" />
                </svg>
              }
            </p>
          </div>,
        dataIndex: 'amountOut',
        key: 'amountOut',
        align: 'left',
        width: 90,
        render: (item) => {
          return (
            <strong className="my-0 ml-2">
              {formatNumberToCurrency(item)}
            </strong>
          )
        }
      },
      ...(expandChannels
        ? optionsChannel?.filter(cn => cn?.value != 'other')?.map((channel) => ({
          title: (
            <div className="d-flex align-items-center justify-content-center">
              {!!channel.logo && <img src={channel.logo} style={{ width: 15, height: 15, marginRight: 4 }} alt={channel.label} />}
              {channel.label}
            </div>
          ),
          dataIndex: 'channel',
          width: 120,
          key: `channel_${channel.code}`,
          render: (item, record) => {
            const variantByChannel = dataGoodsByChannel?.find(item => {
              return item?.variantId == record?.product?.variantId && channel.value == item?.channelCode
            })
            return <>{variantByChannel?.amountOut || 0}</>
          },
          align: 'left',
        }))
        : []),
      (expandChannels
        && {
        title: (
          <div className="d-flex align-items-center justify-content-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#ff5629" class="bi bi-box-seam" viewBox="0 0 16 16" className="mr-2">
              <path d="M8.186 1.113a.5.5 0 0 0-.372 0L1.846 3.5l2.404.961L10.404 2zm3.564 1.426L5.596 5 8 5.961 14.154 3.5zm3.25 1.7-6.5 2.6v7.922l6.5-2.6V4.24zM7.5 14.762V6.838L1 4.239v7.923zM7.443.184a1.5 1.5 0 0 1 1.114 0l7.129 2.852A.5.5 0 0 1 16 3.5v8.662a1 1 0 0 1-.629.928l-7.185 2.874a.5.5 0 0 1-.372 0L.63 13.09a1 1 0 0 1-.63-.928V3.5a.5.5 0 0 1 .314-.464z" />
            </svg>
            {'Xuất kênh khác'}
          </div>
        ),
        dataIndex: 'warehouse',
        width: 150,
        key: `warehouse`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByChannel?.find(item => {
            return item?.variantId == record?.product?.variantId && !item?.channelCode && item?.type == 0
          })
          return <>{variantByChannel?.amountOut || 0}</>
        },
        align: 'left',
      }),
      (expandChannels
        && {
        title: 'Xuất đơn thủ công',
        dataIndex: 'warehouse',
        width: 150,
        key: `warehouse`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByChannel?.find(item => {
            return item?.variantId == record?.product?.variantId && !item?.channelCode && item?.type == 1
          })
          return <>{variantByChannel?.amountOut || 0}</>
        },
        align: 'left',
      }),
      (expandChannels
        && {
        title: 'Xuất đơn POS',
        dataIndex: 'warehouse',
        width: 150,
        key: `warehouse`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByChannel?.find(item => {
            return item?.variantId == record?.product?.variantId && !item?.channelCode && item?.type == 2
          })
          return <>{variantByChannel?.amountOut || 0}</>
        },
        align: 'left',
      }),
      (expandChannels
        && {
        title: 'Xuất điều chỉnh tồn',
        dataIndex: 'warehouse',
        width: 150,
        key: `warehouse`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByChannel?.find(item => {
            return item?.variantId == record?.product?.variantId && !item?.channelCode && item?.type == 4
          })
          return <>{variantByChannel?.amountOut || 0}</>
        },
        align: 'left',
      }),
      (expandChannels
        && {
        title: 'Xuất khác',
        dataIndex: 'warehouse',
        width: 120,
        key: `warehouse`,
        render: (item, record) => {
          const variantByChannel = dataGoodsByChannel?.find(item => {
            return item?.variantId == record?.product?.variantId && !item?.channelCode && item?.type == 3
          })
          return <>{variantByChannel?.amountOut || 0}</>
        },
        align: 'left',
      }),
      {
        title: formatMessage({ defaultMessage: 'Cuối kỳ' }),
        key: 'after',
        align: 'left',
        children: [
          {
            title: formatMessage({ defaultMessage: 'Tồn thực tế' }),
            dataIndex: 'after_actual',
            key: 'after_actual',
            width: 90,
            align: 'left',
            render(item) {
              return <strong className="my-0 ml-2">
                {formatNumberToCurrency(item)}
              </strong>
            },
          },
          {
            title: formatMessage({ defaultMessage: 'Tạm ứng' }),
            dataIndex: 'after_preallocate',
            key: 'after_preallocate',
            align: 'left',
            width: 100,
            render: (item) => {
              return (
                <strong className="my-0 ml-2">
                  {formatNumberToCurrency(item)}
                </strong>
              )
            }
          },]
      },
      {
        title: formatMessage({ defaultMessage: 'Kho' }),
        dataIndex: 'warehouse',
        key: 'warehouse',
        align: 'left',
        width: 100,
        render: (item) => {
          return (
            <div>{item}</div>
          )
        }
      },
    ]
  }, [optionsChannel, expandChannels, expandImport, dataGoodsByChannel, params?.warehouse_type])

  const dataTableTabActions = useMemo(() => {
    return data?.warehouseInventoryTransactionList?.data?.map(item => {
      return {
        sku_product: item?.variant,
        product: item?.variant,
        type: item?.target,
        amountChange: {
          after: item?.after,
          before: item?.before,
          amount: item?.amount,
        },
        before: item?.before,
        after: item?.after,
        warehouse: item?.warehouse?.name,
        type_product: item?.type,
        actor: item?.actor,
        code: item?.actor_ref_code,
        info_product: {
          order_code: item?.order_code,
          bill_order_code: item?.warehouseBill?.order_code,
          actor_ref: item?.actor_ref,
          shipping_code: item?.warehouseBill?.shipping_code,
          order_tracking_number: item?.order_tracking_number
        },
        time: item?.created_at,
        variantUnit: item?.variant?.unit
      }
    })
  }, [data])

  const coulumTableActions = [
    {
      title: formatMessage({ defaultMessage: 'SKU hàng hóa' }),
      dataIndex: 'sku_product',
      key: 'sku_product',
      width: 230,
      fixed: 'left',
      render: (item) => {
        return (
          <div style={{ verticalAlign: 'top' }}>
            <Link style={{ color: "black" }} to={() => linkProductTabAction(item)} target="_blank">
              <InfoProduct sku={item?.sku} />
            </Link>
          </div>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Tên hàng hóa' }),
      dataIndex: 'product',
      key: 'product',
      width: 230,
      fixed: 'left',
      render: (item) => {
        return (
          <div className="d-flex">
            <OverlayTrigger
              overlay={
                <Tooltip title="#1234443241434">
                  <div
                    style={{
                      backgroundColor: "#F7F7FA",
                      width: 160,
                      height: 160,
                      borderRadius: 4,
                      overflow: "hidden",
                      minWidth: 160,
                    }}
                    className="mr-2"
                  >
                    {item?.sme_catalog_product_variant_assets[0]?.asset_url && (
                      <img
                        src={
                          item?.sme_catalog_product_variant_assets[0]?.asset_url
                        }
                        style={{
                          width: 160,
                          height: 160,
                          objectFit: "contain",
                          cursor: "pointer",
                        }}
                        alt=""
                      />
                    )}
                  </div>
                </Tooltip>
              }
            >
              <Link to={() => linkProductTabAction(item)} target="_blank">
                {item?.sme_catalog_product_variant_assets[0]?.asset_url && (
                  <img
                    src={
                      item?.sme_catalog_product_variant_assets[0]?.asset_url
                    }
                    style={{ width: 20, height: 20, objectFit: "contain" }}
                  />
                )}
              </Link>
            </OverlayTrigger>
            <div className="ml-2">
              <div className="d-flex">
                <InfoProduct
                  name={
                    item?.sme_catalog_product?.name
                  }
                  isSingle
                  url={() => linkProductTabAction(item)}
                  setDataCombo={setDataCombo}
                  combo_items={item?.combo_items}
                />
              </div>
              {!!item?.attributes?.length > 0 && (
                <span className="text-secondary-custom mt-2">
                  {item?.name?.replaceAll(
                    " + ",
                    " - "
                  )}
                </span>
              )}
            </div>
          </div>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'ĐVT' }),
      dataIndex: 'variantUnit',
      key: 'variantUnit',
      align: 'left',
      width: 120,
      render: (item) => {
        return (
          <span>
            {item || '--'}
          </span>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Loại tồn' }),
      dataIndex: 'type',
      key: 'type',
      align: 'left',
      width: 120,
      render: (item) => {
        return (
          <span>
            {_.find(
              TAB_HISTORY_STATUS,
              (_tab) => _tab?.status == item
            )?.title || "--"}
          </span>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Thay đổi' }),
      dataIndex: 'amountChange',
      key: 'amountChange',
      align: 'left',
      width: 100,
      render: (item) => {
        return (
          <div>
            <strong
              className={
                item?.amount >= 0
                  ? "text-success"
                  : "text-danger"
              }
            >
              {item?.amount > 0 && (
                <span>+</span>
              )}
              <span>{formatNumberToCurrency(item?.amount)}</span>
            </strong>
          </div>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Trước' }),
      dataIndex: 'before',
      key: 'before',
      align: 'left',
      width: 160,
      render: (item) => {
        return (
          <strong className="my-0 ml-2" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {formatNumberToCurrency(item)}
          </strong>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Sau' }),
      dataIndex: 'after',
      key: 'after',
      align: 'left',
      width: 160,
      render: (item) => {
        return (
          <strong className="my-0 ml-2" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {formatNumberToCurrency(item)}
          </strong>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Kho' }),
      dataIndex: 'warehouse',
      key: 'warehouse',
      align: 'left',
      width: 120,
      render: (item) => {
        return (
          <div>{item}</div>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Loại' }),
      dataIndex: 'type_product',
      key: 'type_product',
      align: 'left',
      width: 120,
      render: (item) => {
        return (
          <span className="my-0">
            {_.find(
              TYPE_HISTORY_TRANSACTION,
              (_type) => _type?.value === item
            )?.label || "--"}
          </span>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Phát sinh từ	' }),
      dataIndex: 'actor',
      key: 'actor',
      align: 'left',
      width: 100,
      render: (item) => {
        return (
          <span className="my-0">
            {_.find(
              ACTOR_HISTORY_TRANSACTION,
              (_actor) => _actor?.value === item
            )?.label || "--"}
          </span>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Mã phiếu' }),
      dataIndex: 'code',
      key: 'code',
      width: 150,
      render: (item) => {
        return (
          <span className="my-0">
            {item || '--'}
          </span>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Thông tin' }),
      dataIndex: 'info_product',
      key: 'info_product',
      width: 200,
      render: (item) => {
        return (
          <div className="d-flex flex-column">
            {(!!item?.bill_order_code ||
              !!item?.order_code) && (
                <>
                  <span className="text-secondary-custom">
                    {formatMessage({ defaultMessage: "Mã đơn hàng" })}:
                  </span>
                  <Link to={`/orders/${item.actor_ref}`} target="_blank">
                    <span style={{ color: '#FF5629' }} className="my-0">
                      {item?.order_code || item?.bill_order_code}
                    </span>
                  </Link>

                </>
              )}
            {(!!item?.shipping_code ||
              !!item?.order_tracking_number) && (
                <>
                  <span className="text-secondary-custom mt-2">
                    {formatMessage({ defaultMessage: "Mã vận đơn" })}:
                  </span>
                  <Link to={`/orders/${item.actor_ref}`} target="_blank">
                    <span style={{ color: '#FF5629' }} className="my-0">
                      {item?.order_tracking_number || item?.shipping_code}
                    </span>
                  </Link>
                </>
              )}
          </div>
        )
      }
    },
    {
      title: formatMessage({ defaultMessage: 'Thời gian' }),
      dataIndex: 'time',
      key: 'time',
      width: 120,
      render: (item) => {
        return (
          <div
            className="d-flex flex-column"
            style={{ whiteSpace: "pre-wrap", verticalAlign: 'top' }}
          >
            {dayjs(item).format(
              "DD/MM/YYYY[\n]HH:mm"
            )}
          </div>
        )
      }
    },
  ];

  const [pagination, setPagination] = useState(null);
  const basePath = '/products/warehouse-bill/history';
  const actionColumns = useMemo(() => {
    return coulumTableActions.map((column) => ({
      ...column,
      ellipsis: false,
      onCell: () => ({
        style: {
          maxWidth: column?.width,
          whiteSpace: 'normal',
          wordBreak: 'break-word',
          overflowWrap: 'anywhere',
        },
      }),
    }));
  }, [coulumTableActions]);

  useEffect(() => {
    if (tabPage === 'actions') {
      setPagination({
        page,
        totalPage: totalPage || 1,
        limit,
        totalRecord: totalRecord || 0,
        count: data?.warehouseInventoryTransactionList?.data?.length || 0,
        loading,
        basePath,
        showOptions: true,
      });
    } else {
      setPagination({
        page,
        totalPage: totalPageTabGoods || 1,
        limit,
        totalRecord: totolRecordTabGoods || 0,
        count: data2?.warehouseInventoryHistories?.data?.items?.length || 0,
        loading: loadingGoods,
        basePath,
        showOptions: true,
      });
    }
  }, [tabPage, page, totalPage, totalPageTabGoods, limit, totalRecord, totolRecordTabGoods, loading, loadingGoods, data?.warehouseInventoryTransactionList?.data?.length, data2?.warehouseInventoryHistories?.data?.items?.length]);

  return (
    <>
      <Card className="tw-mt-4" overFlowX={false}>
        {tabPage == "actions" && (
          <>
            <p className="text-info mb-2" style={{ fontStyle: 'italic' }}>{formatMessage({ defaultMessage: 'Hệ thống chỉ lưu trữ dữ liệu thay đổi tồn trong vòng 2 tháng gần nhất' })}</p>
            <div className="d-flex w-100 py-2 tw-mb-2" style={{ background: "#fff", zIndex: 1 }}>
              <Tab
                tabs={TAB_HISTORY_STATUS.map((_tab) => {
                  const { title, status } = _tab;
                  return {
                    label: <>{title} (<WarehouseBillHistoryCount whereCondition={status ? { ...whereCondition, target: { _eq: status } } : _.omit(whereCondition, "target")} />)</>,
                    value: status,
                    key: status,
                    isActive: () => status == (params?.status || ""),
                    onClick: () => history.push(`/products/warehouse-bill/history?${queryString.stringify({ ...params, page: 1, status })}`),
                  };
                })}
              />
            </div>
          </>
        )}
        <TableBasic
          columns={tabPage == 'goods' ? coulumTableGoods.filter(Boolean) : actionColumns}
          data={tabPage == 'goods' ? (dataTableTabGoods || []) : (dataTableTabActions || [])}
          loading={tabPage == 'goods' ? loadingGoods : loading}
          error={tabPage == 'goods' ? errorGoods : error}
          refetch={tabPage == 'goods' ? refetchGoods : refetch}
          emptyMessage={formatMessage({ defaultMessage: 'Chưa có lịch sử thay đổi tồn' })}
          enableHorizontalScroll
          headerSticky
          headerStickyTop={60}
          tableLayout={tabPage === 'actions' ? 'fixed' : undefined}
        />
      </Card>
      {pagination && <div className="tw-mt-4">
        <Pagination {...pagination} />
      </div>}
      <ModalCombo dataCombo={dataCombo} onHide={() => setDataCombo(null)} />

    </>
  );
};

export default memo(WarehouseBillHistoryTable);
