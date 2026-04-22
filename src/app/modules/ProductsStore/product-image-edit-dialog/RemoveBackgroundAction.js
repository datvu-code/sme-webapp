import React, { useState } from "react";
import { ButtonGroup, Dropdown, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { CircleProgress, ExpandIcon } from "../../Order/order-v2/Icon";
import FrameAlignOverlayFirstTime from "./FrameAlignOverlayFirstTime";
import { useClickOutside } from "../../../../hooks/useClickOutside";

const RemoveBackgroundAction = ({ setHasRemovedBrg, onRemoveBackground, error, loading, currentQuota, loadingQuota }) => {
    const { formatMessage } = useIntl();
    const disable = loading || loadingQuota || currentQuota <= 0
    const ACTION_REMOVE_BRG_AND_FRAME_ALIGNED = 1
    const ACTION_REMOVE = 2
    const LIST_ACTION = [
        {
            key: ACTION_REMOVE_BRG_AND_FRAME_ALIGNED,
            label: formatMessage({ defaultMessage: "Xoá nền & căn theo khung" }),
            component: <ButtonWrapper
                disabled={disable}
                onClick={() => {
                    if (!loading)
                        on_remove_background_and_align_frame()
                }}>
                {formatMessage({ defaultMessage: "Xoá nền & căn theo khung" })}
                <FrameAlignOverlayFirstTime handleSingleProduct />
                <AlignFrameContent />
                {!!loading && <CircleProgress />}
            </ButtonWrapper>,
            onClick: () => {
                on_remove_background_and_align_frame()
            }
        },
        {
            key: ACTION_REMOVE,
            label: formatMessage({ defaultMessage: "Xoá nền" }),
            component: <ButtonWrapper
                disabled={disable}
                onClick={() => {
                    if (!loading)
                        on_remove_background()
                }}>
                {formatMessage({ defaultMessage: "Xoá nền" })}
                {!!loading && <CircleProgress />}
            </ButtonWrapper>,
            onClick: () => {
                on_remove_background()
            }
        },
    ]

    const on_remove_background_and_align_frame = () => {
        if (disable) return
        setHasRemovedBrg(true);
        onRemoveBackground(1)
    }

    const on_remove_background = () => {
        if (disable) return
        setHasRemovedBrg(true)
        onRemoveBackground(0)
    }

    const [toggle, setToggle] = useState(false)
    const ref = useClickOutside(() => setToggle(false));
    const [currentAction, setcurrentAction] = useState(ACTION_REMOVE_BRG_AND_FRAME_ALIGNED)
    return (
        <div>
            <div className="row mb-4 mx-0" style={{ position: "relative" }}>
                {LIST_ACTION.find(act => act.key == currentAction).component}
                <button
                    ref={ref}
                    className="btn btn-secondary"
                    onClick={() => { setToggle(true) }}
                    style={{ borderRadius: 6, width: 40 }}
                    disabled={!!loading} >
                    <ExpandIcon />
                </button>
                {toggle &&
                    <div
                        ref={ref}
                        style={{
                            position: "absolute",
                            background: "#fff",
                            width: 230,
                            left: "0px",
                            padding: "10px 2rem",
                            top: "40px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            boxShadow: "0px 3px 8px #00000018"
                        }}>
                        {LIST_ACTION.filter(action => action.key != currentAction).map(action =>
                            <div key={action.key} disabled={disable}
                                onClick={() => {
                                    setcurrentAction(action.key);
                                    action.onClick();
                                    setToggle(false)
                                }}>{action.label}</div>)}
                    </div>}
            </div>
            <div className="row mb-4 mx-0">
                {formatMessage({ defaultMessage: "Còn {quota} lượt xoá nền" }, { quota: currentQuota })}
                <OverlayContent text={"1 lượt xoá nền = 1 ảnh được xử lý"} placement="bottom" toggle={<QuestionIcon />} />
            </div>

            {!currentQuota && !loadingQuota && <RunOutOfQuota />}
            {error &&
                <div style={{ border: "1px solid #FF0000", borderRadius: 4, background: "#FF000019" }} className="p-3 d-flex">
                    <WarningIcon fill="#FF0000" />
                    <span className="ml-3">
                        {formatMessage({ defaultMessage: "Đã có lỗi xảy ra trong quá trình xoá nền." })} &nbsp;
                        <span style={{ fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}
                            onClick={() => {
                                // mở retry
                                if (disable) return
                                LIST_ACTION.find(act => act.key == currentAction).onClick()
                            }}
                        >{formatMessage({ defaultMessage: "Thử lại" })}</span> &nbsp;
                    </span>
                </div>}
        </div>
    )
}

const ButtonWrapper = ({ children, onClick, disabled }) => {
    return <div className="btn btn-secondary mr-2 cursor-pointer d-flex justify-content-center align-items-center" style={{ borderRadius: 6, width: 210, opacity: disabled ? 0.8 : 1 }}
        onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!disabled)
                onClick();
        }}>{children}</div>
}

export const AlignFrameContent = () => {
    const { formatMessage } = useIntl();
    return <OverlayContent
        toggle={<QuestionIcon />}
        text={<div style={{ width: 300 }} >
            <div style={{ textAlign: "start", marginBottom: 12 }}>
                {formatMessage({ defaultMessage: "Sau khi xóa nền hệ thống sẽ tự điều chỉnh vị trí ảnh để khớp khung mẫu, giúp bạn đặt ảnh vào khung nhanh hơn." })}
            </div>
            <div>
                <img
                    src={toAbsoluteUrl("/media/frame-align-template.png")}
                    alt="frame-align-template"
                    width={300}
                    style={{ padding: "8px", borderRadius: "6px", border: "1px solid rgb(201, 201, 201)" }}
                />
            </div>
        </div>} placement="right" />
}
export const RunOutOfQuota = () => {
    const { formatMessage } = useIntl();
    return <div style={{ border: "1px solid #0088FF", borderRadius: 4, background: "#0088FF19" }} className="p-3 d-flex mb-4">
        <InfoIcon fill="#0088FF" />
        <span className="ml-3">
            {formatMessage({ defaultMessage: "Bạn đã dùng hết lượt xóa nền hiện có. Vui lòng liên hệ bộ phận CSKH qua số hotline" })} &nbsp;
            <span style={{ fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}>0868.747.247</span> &nbsp;
            {formatMessage({ defaultMessage: "để được hỗ trợ" })} &nbsp;
        </span>
    </div>
}
export const OverlayContent = ({ text, placement = "auto", toggle, defaultShow = false }) => {
    return <OverlayTrigger
        overlay={
            <Tooltip>
                <span>{text}</span>
            </Tooltip>
        }
        defaultShow={defaultShow}
        placement={placement}
    >
        <span className='ml-2' style={{ cursor: 'pointer' }}>
            {toggle}
        </span>
    </OverlayTrigger>
}

export const InfoIcon = ({ fill = "#212121" }) => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill={fill} className="bi bi-info-circle" viewBox="0 0 16 16" style={{ flex: "none" }}>
    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
</svg>

export const WarningIcon = ({ fill = "#212121" }) => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill={fill} className="bi bi-exclamation-triangle" viewBox="0 0 16 16" style={{ flex: "none" }}>
    <path d="M7.938 2.016A.13.13 0 0 1 8.002 2a.13.13 0 0 1 .063.016.15.15 0 0 1 .054.057l6.857 11.667c.036.06.035.124.002.183a.2.2 0 0 1-.054.06.1.1 0 0 1-.066.017H1.146a.1.1 0 0 1-.066-.017.2.2 0 0 1-.054-.06.18.18 0 0 1 .002-.183L7.884 2.073a.15.15 0 0 1 .054-.057m1.044-.45a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767z" />
    <path d="M7.002 12a1 1 0 1 1 2 0 1 1 0 0 1-2 0M7.1 5.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z" />
</svg>

export const QuestionIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-question-circle" viewBox="0 0 16 16">
    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
    <path d="M5.255 5.786a.237.237 0 0 0 .241.247h.825c.138 0 .248-.113.266-.25.09-.656.54-1.134 1.342-1.134.686 0 1.314.343 1.314 1.168 0 .635-.374.927-.965 1.371-.673.489-1.206 1.06-1.168 1.987l.003.217a.25.25 0 0 0 .25.246h.811a.25.25 0 0 0 .25-.25v-.105c0-.718.273-.927 1.01-1.486.609-.463 1.244-.977 1.244-2.056 0-1.511-1.276-2.241-2.673-2.241-1.267 0-2.655.59-2.75 2.286m1.557 5.763c0 .533.425.927 1.01.927.609 0 1.028-.394 1.028-.927 0-.552-.42-.94-1.029-.94-.584 0-1.009.388-1.009.94" />
</svg>

export default RemoveBackgroundAction