import React, { useEffect, useState } from 'react'
import { useIntl } from 'react-intl';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { CloseIcon } from '../../Order/order-v2/Icon';

const W = 256
const FrameAlignOverlayFirstTime = ({ handleSingleProduct = false }) => {
    const { formatMessage } = useIntl();
    const [showAlignFrameOverlay, setShowAlignFrameOverlay] = useState(false)

    useEffect(() => {
        let __ = true;
        if (handleSingleProduct) {
            __ = Boolean(localStorage.getItem("single_align_frame_overlay"))
            if (!__)
                localStorage.setItem("single_align_frame_overlay", "true")
        }
        else {
            __ = Boolean(localStorage.getItem("multiple_align_frame_overlay"))
            if (!__)
                localStorage.setItem("multiple_align_frame_overlay", "true")
        }
        setShowAlignFrameOverlay(!__);
    }, [handleSingleProduct])

    if (!!showAlignFrameOverlay)
        return (
            <span style={{ position: "relative" }}>
                <div style={{
                    borderBottom: "6px solid transparent",
                    borderRight: "6px solid #fff",
                    borderTop: "6px solid transparent",
                    height: 0,
                    left: "0px",
                    position: "absolute",
                    transform: "translateY(-30%)",
                    width: 0,
                    zIndex: 2,
                    top: "30%",
                }}>

                </div>
                <div style={{
                    background: "#fff",
                    borderRadius: "6px",
                    boxShadow: "-1px 1px 8px #d9d9d9",
                    left: "6px",
                    padding: "10px",
                    position: "absolute",
                    transform: "translateY(-30%)",
                    width: W,
                    zIndex: 1,
                    top: "30%",
                }} >
                    <div style={{ fontWeight: 600, textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        {formatMessage({ defaultMessage: "Căn ảnh theo khung" })}
                        <CloseIcon
                            width={12}
                            height={12}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation()
                                setShowAlignFrameOverlay(false)
                            }} />
                    </div>
                    <div>
                        <img
                            src={toAbsoluteUrl("/media/frame-align-overlay.png")}
                            alt="frame-align-overlay"
                            width={236}
                            height={176}
                        />
                    </div>
                    <div style={{ textAlign: "left", marginTop: 10 }}>
                        {formatMessage({ defaultMessage: "Hệ thống AI sẽ tự điều chỉnh vị trí ảnh để khớp khung mẫu, giúp bạn đặt ảnh vào khung nhanh hơn." })}
                    </div>
                </div>
            </span>
        )
    return <></>
}

export default FrameAlignOverlayFirstTime