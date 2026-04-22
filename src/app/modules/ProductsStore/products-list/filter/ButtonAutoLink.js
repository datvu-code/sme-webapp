/*
 * Created by duydatpham@gmail.com on 23/02/2023
 * Copyright (c) 2023 duydatpham@gmail.com
 */
import { useQuery } from "@apollo/client";
import React, { memo, useEffect } from "react";
import query_scGetJobAutoLinkSmeProduct from "../../../../../graphql/query_scGetJobAutoLinkSmeProduct";
import { formatNumberToCurrency } from "../../../../../utils";
import { useIntl } from "react-intl";
import { Button } from "@/ui/common";

export default memo(({ onAutoLinkProduct, onAutoLinkProductInfo, product_type }) => {
    const { formatMessage } = useIntl();
    const { data, loading, refetch } = useQuery(query_scGetJobAutoLinkSmeProduct, {
        fetchPolicy: 'network-only',
        variables: {
            product_type
        }
    })

    useEffect(() => {
        let interval = setInterval(refetch, 5000);
        return () => clearInterval(interval)
    }, [])


    if (!!data?.scGetJobAutoLinkSmeProduct && data?.scGetJobAutoLinkSmeProduct?.total_processed != data?.scGetJobAutoLinkSmeProduct?.total_product)
        return <Button
            variant="primary"
            className="tw-border-0"
            style={{ position: 'relative' }}
            type="button"
            onClick={(e) => {
                e.preventDefault();
                !!onAutoLinkProductInfo && onAutoLinkProductInfo(true);
            }}>
            <span className="spinner spinner-primary tw-mr-2">&ensp;&ensp;&ensp;</span>
            {formatMessage({ defaultMessage: 'Liên kết tự động' })}
            <div style={{
                height: 4, backgroundColor: '#E8ECEF',
                position: 'absolute',
                borderRadius: 6, overflow: 'hidden',
                bottom: 2, left: 2, right: 2
            }} >
                <div style={{
                    height: 4, position: 'absolute', top: 0, left: 0,
                    right: `${formatNumberToCurrency(100 - data?.scGetJobAutoLinkSmeProduct?.total_processed * 100 / (data?.scGetJobAutoLinkSmeProduct?.total_product || 1), 2, true)}%`, backgroundColor: '#FF562A',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }} >
                </div>
            </div>
        </Button>
    return <Button
        variant="primary"
        className="tw-border-0"
        type="button"
        onClick={(e) => {
            e.preventDefault();
            !!onAutoLinkProduct && onAutoLinkProduct(true);
        }}>
        {formatMessage({ defaultMessage: 'Liên kết tự động' })}
    </Button>
})