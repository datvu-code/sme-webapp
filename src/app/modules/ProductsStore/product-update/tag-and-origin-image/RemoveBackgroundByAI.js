import { useQuery } from "@apollo/client";
import React, { Fragment, useCallback, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import query_scGetSmeQuota from "../../../../../graphql/query_scGetSmeQuota";
import StepRemoveBackground from "./StepRemoveBackground";
import StepSelectImage from "./StepSelectImage";
import { parseItemSelected } from "./ProductImageLine";

const RemoveBackgroundByAI = ({ products, setRemoveBgrByAI, onSubmitRemoveBgr }) => {
    const { formatMessage } = useIntl();
    const [step, setStep] = useState(1)
    const [selectedId, setSelectedId] = useState([]); // parseItemSelected output
    const [currentQuota, setCurrentQuota] = useState(0);
    const [pendingProducts, setPendingProduct] = useState(products)
    const { loading: loadingQuota } = useQuery(query_scGetSmeQuota, {
        onCompleted: (data) => {
            setCurrentQuota(data?.scGetSmeQuota?.current_quota || 0)
        }
    })

    const getStyle = useCallback((curr) => {
        if (curr == step) {
            return { fontWeight: 'bold', fontSize: 14, color: '#FE5629', cursor: 'pointer', padding: "0 8px" }
        }
        return { fontWeight: 'normal', fontSize: 14, cursor: 'pointer', padding: "0 8px" }
    }, [step])

    const selected = useMemo(() => {
        const _images = pendingProducts?.map(p => {
            let assets = [...p?.coverImages, p?.imageOrigin];
            const __ = selectedId?.find(s => s?.productId == p?.id)
            const img = assets?.find(a => a?.id == __?.asset_id && __?.type == a?.type)
            if (!img) return null;
            return parseItemSelected(img, p?.id)
        })?.filter(Boolean)
        return _images
    }, [selectedId, pendingProducts])

    const onSetProducts = (_image, productId) => {
        const id = _image?.id
        const asset_id = _image?.asset_id
        const source = _image?.source;
        const type = _image?.type;

        setPendingProduct(prev => {
            return prev?.map(p => {
                if (p?.id != productId) return p;
                return {
                    ...p,
                    imageOrigin: {
                        ...p?.imageOrigin,
                        ...(p?.imageOrigin?.id == asset_id && type == 4 ?
                            {
                                source,
                                id
                            } : {})
                    },
                    coverImages: p?.coverImages?.map(c => {
                        if (c?.id == asset_id && type == 1)
                            return {
                                ...c,
                                source,
                                id
                            }
                        return c
                    })
                }
            })
        })

        setSelectedId(prev => {
            return prev?.map(p => {
                if (p?.productId == productId)
                    return {
                        ...p,
                        asset_id: id,
                        source
                    }
                return p
            })
        })
    }
    return (
        <Fragment>
            <Card style={{ position: 'relative' }}>
                <CardBody>
                    <div style={{
                        textAlign: 'center',
                        paddingBottom: "16px",
                        margin: "0 -1rem",
                        borderBottom: "1px solid rgb(201, 201, 201)",
                    }} >
                        <span style={getStyle(1)}>1. {formatMessage({ defaultMessage: "Lựa chọn ảnh gốc" })}</span>
                        <span style={getStyle(2)}>2. {formatMessage({ defaultMessage: "Tiến hành xoá nền" })}</span>
                    </div>
                    {step == 1 && <StepSelectImage
                        selected={selected}
                        setSelected={(list) => { setSelectedId(list?.sort((a, b) => a?.id - b?.id)) }}
                        setStep={setStep}
                        products={pendingProducts}
                        currentQuota={currentQuota}
                        loadingQuota={loadingQuota}
                        setRemoveBgrByAI={setRemoveBgrByAI}
                        setProducts={onSetProducts}
                    />}
                    {step == 2 && <StepRemoveBackground
                        currentQuota={currentQuota}
                        pendingImages={selected}
                        products={pendingProducts}
                        setStep={setStep}
                        onSubmitRemoveBgr={onSubmitRemoveBgr}
                        setCurrentQuota={setCurrentQuota}
                        setProducts={onSetProducts}
                    />}
                </CardBody>
            </Card>
        </Fragment>
    )
};

export default RemoveBackgroundByAI;