import queryString from "querystring";
import React, { useMemo, useState } from 'react';
import { useLocation } from "react-router-dom";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { useIntl } from "react-intl";
import dayjs from "dayjs";
import { useMutation, useQuery } from "@apollo/client";
import mutate_mktSaveWarningConfigStore from "../../../../graphql/mutate_mktSaveWarningConfigStore";
import query_mktListWarningConfigStore from "../../../../graphql/query_mktListWarningConfigStore";
import ModalAddVariant1 from "./ModalAddVariant1";
import { queryGetScProductVariants2 } from "../Constants";
import { TableBasic } from "../../../../ui/common";
import { SwitchStandalone } from "../../../../ui/common/Switch";

const WarningPriceConfig = ({ dataStoreAndChannel, setLoading }) => {
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const [dialogVariant, setDialogVariant] = useState(null)
    const [alreadyAdded, setAlreadyAdded] = useState([])
    const currentChannels = useMemo(() => {
        return (params?.channel || "")?.split(",").filter(item => item);
    }, [params?.channel])

    const [saveWarningConfigStore] = useMutation(mutate_mktSaveWarningConfigStore, {
        awaitRefetchQueries: true,
        refetchQueries: ['mktListWarningConfigStore'],
        onCompleted: (data) => { setLoading(false) },
        onError: (e) => { setLoading(false) }
    });
    const { data: dataStoreConfig, loading: loadingConfig, error: errorConfig, refetch: refetchConfig } = useQuery(query_mktListWarningConfigStore);

    const onSaveWarningConfigStore = async (status, storeId, variantIds) => {
        setLoading(true)
        saveWarningConfigStore({
            variables: {
                warning_config_store: {
                    // id: null,
                    status: !!status ? 1 : 0,
                    store_id: storeId,
                },
                warning_config_variants: variantIds
            }
        })
    }

    const mockData = useMemo(() => {
        return dataStoreAndChannel?.sc_stores?.filter(_store => !currentChannels.length || currentChannels.includes(_store.connector_channel_code))
            .map((_store, index) => {
                const channel = dataStoreAndChannel?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                const storeConfig = dataStoreConfig?.mktListWarningConfigStore?.find(_ => _?.store_id == _store?.id)
                return {
                    name: _store.name,
                    store_id: _store.id,
                    number_of_products: storeConfig?.variant_count || 0,
                    status: !!storeConfig?.status,
                    updated_at: storeConfig?.updated_at,
                    logo: channel?.logo_asset_url,
                    warningConfigVariants: storeConfig?.warningConfigVariants?.map(_ => ({ id: _?.id, sc_variant_id: _?.sc_variant_id })),
                    noConfig: !storeConfig?.variant_count
                }
            })
    }, [dataStoreAndChannel, currentChannels, dataStoreConfig])

    const onOpenVariantModal = async (storeId, warningConfigVariants, status) => {
        const scVariants = await queryGetScProductVariants2(warningConfigVariants?.map(_ => _?.sc_variant_id))
        const _products = {};
        scVariants.forEach(variant => {
            if (!_products[variant?.product?.id]) {
                _products[variant?.product?.id] = {
                    id: variant.product?.id,
                    name: variant?.product?.name,
                    productVariants: []
                }
            }
            const configVariant = warningConfigVariants?.find(_ => _?.sc_variant_id == variant?.id)
            _products[variant?.product?.id].productVariants?.push({
                id: variant?.id,
                price: variant?.price,
                price_minimum: variant?.price_minimum,
                name: variant?.name,
                stock_on_hand: variant?.stock_on_hand,
                _disable: false,//true,
                _id: configVariant?.id, // cái này để fill vào data để gửi update để tránh gửi null lên, dù chưa dùng đến nhưng cứ xử lý luôn cho chắc
            })
        })
        setAlreadyAdded(Object.values(_products))
        setDialogVariant({ storeId, status });
    }

    const columns = useMemo(() => {
        return [
            {
                title: 'Gian hàng',
                dataIndex: 'name',
                key: 'name',
                align: 'left',
                width: '50%',
                render: (_item, record) => {
                    return <div>
                        <div className='tw-flex tw-items-center'> <img src={record?.logo} alt="" style={{ width: 20, height: 20, marginRight: 8 }} /> {record?.name}</div>
                    </div>
                }
            },
            {
                title: 'Hàng hoá',
                dataIndex: 'number_of_products',
                key: 'number_of_products',
                align: 'left',
                width: '20%',
                render: (value, record) => {
                    return <div className="d-flex align-items-center justify-content-between">
                        {!record?.noConfig ? <>
                            <span>{value}</span>
                            <i onClick={() => { onOpenVariantModal(record?.store_id, record?.warningConfigVariants, record?.status) }}
                                className="far fa-edit cursor-pointer" style={{ margin: 'auto 10px', fontSize: '14px' }}></i>
                        </> :
                            <div>
                                <span className="text-primary cursor-pointer"
                                    onClick={() => { onOpenVariantModal(record?.store_id, record?.warningConfigVariants, record?.status) }}>
                                    {formatMessage({ defaultMessage: 'Chọn hàng hoá' })}</span>
                            </div>}
                    </div>
                }
            },
            {
                title: 'Trạng thái',
                dataIndex: 'status',
                key: 'status',
                align: 'center',
                width: '10%',
                render: (value, record) => (
                    <div className="tw-flex tw-justify-center">
                        <SwitchStandalone
                            size="sm"
                            checked={!!value}
                            onChange={(checked) => {
                                onSaveWarningConfigStore(checked, record?.store_id, record?.warningConfigVariants || []);
                            }}
                        />
                    </div>
                )
            },
            {
                title: 'Thời gian cập nhật',
                dataIndex: 'updated_at',
                key: 'updated_at',
                align: 'left',
                width: '20%',
                render: (value, record) => {
                    return <span>{!!value ? dayjs(value).format('HH:mm DD/MM/YYYY') : "--"}</span>
                }
            }
        ]
    }, [formatMessage]);

    const emptyMessage = (
        <div className="d-flex flex-column align-items-center justify-content-center my-10">
            <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
            <span className="mt-4">{formatMessage({ defaultMessage: 'Không có gian hàng nào ' })}</span>
        </div>
    );

    return (
        <div>
            <TableBasic
                columns={columns}
                data={mockData}
                loading={loadingConfig}
                error={errorConfig}
                refetch={refetchConfig}
                emptyMessage={emptyMessage}
                headerRoundRadius={8}
            />
            {!!dialogVariant &&
                <ModalAddVariant1
                    totalVariant={0}
                    alreadyAdded={alreadyAdded}
                    store_id={dialogVariant?.storeId}
                    onHide={() => {
                        setDialogVariant(null)
                    }}
                    onAddVariants={(products) => {
                        const variants = products?.flatMap(p => p?.productVariants?.map(variant => {
                            const configVariant = alreadyAdded?.find(_ => _?.id == variant?.id)
                            return ({ id: configVariant?._id || null, sc_variant_id: variant.id })
                        }))
                        // console.log(variants);
                        // return
                        // if (!!products?.length) {
                        onSaveWarningConfigStore(dialogVariant?.status, dialogVariant?.storeId, variants)
                        // }
                    }} />
            }
        </div>
    )
}

export default WarningPriceConfig