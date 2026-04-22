import React from "react";
import { useIntl } from "react-intl";
import { OverlayContent, QuestionIcon, RunOutOfQuota } from "../../product-image-edit-dialog/RemoveBackgroundAction";
import ProductImageLine, { parseItemSelected } from "./ProductImageLine";

const StepSelectImage = ({ selected, setSelected, setStep, products, currentQuota, loadingQuota, setRemoveBgrByAI, setProducts }) => {
    const { formatMessage } = useIntl();
    const isSelectedAll = !!products?.every(p => !!selected?.some(s => s?.asset_id == p?.coverImages?.[0]?.id))
    const outOfQuota = selected?.length > currentQuota;
    return <div>
        <div className="row justify-content-between mx-0 py-4">
            <span className="switch d-flex">
                {formatMessage({ defaultMessage: "Chọn tất cả ảnh bìa" })}
                <label style={{ transform: 'scale(0.7)' }}>
                    <input
                        type={'checkbox'}
                        style={{ background: '#F7F7FA', border: 'none' }}
                        onChange={() => {
                            if (isSelectedAll) setSelected([])
                            else setSelected(products?.map(p => parseItemSelected(p?.coverImages?.[0], p?.id)))
                        }}
                        checked={isSelectedAll}
                    />
                    <span></span>
                </label>
            </span>
            <div className="row mb-4 mx-0">
                {formatMessage({ defaultMessage: "Còn {quota} lượt xoá nền" }, { quota: currentQuota })}
                <OverlayContent text={"1 lượt xoá nền = 1 ảnh được xử lý"} placement="bottom" toggle={<QuestionIcon />} />
            </div>
        </div>
        {!loadingQuota && outOfQuota && <div className="mb-4"><RunOutOfQuota /></div>}
        {!selected.length ?
            <div style={{ color: "#555" }}>{formatMessage({ defaultMessage: "Vui lòng chọn ảnh cần xoá nền" })}</div> :
            <div>
                <span style={{ color: "#555" }}>{formatMessage({ defaultMessage: "Đã chọn:" })}</span> &nbsp;
                <strong>{formatMessage({ defaultMessage: "{num} hình ảnh" }, { num: selected.length })}</strong>
            </div>}
        <div className="mt-4">
            {products?.map((product, index) => {
                return <ProductImageLine
                    key={index}
                    avatar={product?.imgOriginAvatar?.source}
                    productName={product?.name}
                    selected={selected}
                    setSelected={setSelected}
                    images={product?.coverImages}
                    imgOrigin={product?.imageOrigin}
                    productId={product?.id}
                    sku={product?.sku}
                    onEdit={(_image) => { setProducts(_image, product?.id) }}
                />
            })}
        </div>
        <div className='d-flex justify-content-end px-4 pt-4' style={{ margin: "0 -1rem", borderTop: "1px solid rgb(201, 201, 201)", }}>
            <button
                className="btn btn-secondary mr-2"
                style={{ width: 150 }}
                onClick={e => {
                    e.preventDefault()
                    setRemoveBgrByAI(false)
                }}
            >
                {formatMessage({ defaultMessage: 'Huỷ' })}
            </button>

            {outOfQuota ? <OverlayContent
                text={formatMessage({ defaultMessage: "Số ảnh đã chọn vượt quá số lượt xoá nền còn lại." })}
                placement="top"
                toggle={
                    <button
                        className="btn btn-primary"
                        style={{ minWidth: 150 }}
                        disabled={outOfQuota}
                        onClick={() => {
                            setStep(2)
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Tiếp theo' })}
                    </button>}
            /> : <button
                className="btn btn-primary"
                style={{ minWidth: 150 }}
                disabled={!selected.length}
                onClick={() => {
                    setStep(2)
                }}
            >
                {formatMessage({ defaultMessage: 'Tiếp theo' })}
            </button>
            }
        </div>
    </div>
}

export default StepSelectImage