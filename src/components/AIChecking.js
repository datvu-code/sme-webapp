import { useMutation } from "@apollo/client";
import { useEffect, useRef, useState } from "react";
import Overlay from "react-bootstrap/Overlay";
import { useIntl } from "react-intl";
import mutate_scAIAnalyzeSeoScore from "../graphql/mutate_scAIAnalyzeSeoScore";
import mutate_scAIGenerate from "../graphql/mutate_scAIGenerate";
import { AISuggestionIcon, AICircleProgress, RefButton } from "./AISuggestion";
import { TextEditorNoFormik } from "../_metronic/_partials/controls/forms/TextEditorNoFormik";
import { TextEditorShopeeNoFormik } from "../_metronic/_partials/controls/forms/TextEditorShopeeNoFormik";
import { TYPE_DES, TYPE_TITLE, id_key, handleDescriptionExtend } from "../utils/functionAI";

/** Đang xử lý theo case lẻ nên dùng luôn id_key để xử lý còn xử lý hàng loạt thì cần ids_key */
const AIChecking = ({ type = TYPE_TITLE, category, keyword, setValue, sc_product_id, special_type = 0, store_id }) => {
    const ref = useRef(null);
    const areaRef = useRef(null);
    const toggleRef = useRef(null);
    const [show, setShow] = useState(false);
    const { formatMessage } = useIntl();
    const [selected, setSelected] = useState(-1)
    const [mapStatus, setMapStatus] = useState({})
    const [dataSuccess, setDataSuccess] = useState(null)
    const [showRp, setShowRp] = useState(false)

    const [getAIAnalyzeSeoScore, { data: dataChecking, loading }] = useMutation(mutate_scAIAnalyzeSeoScore, {
        fetchPolicy: "no-cache",
        onCompleted: (data) => {
            const is_pass = (data?.scAIAnalyzeSeoScore?.list_success || [])?.find(_ => _?.id_key == id_key)?.is_pass
            let status = is_pass;
            setMapStatus(prev => ({ ...prev, [keyword]: status }))
        }
    });

    const [getAIGenerate, { loading: loadingGenerate }] = useMutation(mutate_scAIGenerate, {
        fetchPolicy: "no-cache",
        onCompleted: (data) => {
            const _ = data?.scAIGenerate?.list_success?.find(_ => _?.id_key == id_key)
            setDataSuccess({ ..._, description_extend: handleDescriptionExtend(_?.description_extend) })
            if (!!data?.scAIGenerate?.list_success?.length) setSelected(0)
            else setSelected(-1)
        },
        onError: () => {
            setSelected(-1)
        }
    });

    useEffect(() => {
        const clickEvent = (e) => {
            if (e.target) {
                if (!areaRef.current?.contains(e.target) && !toggleRef.current?.contains(e.target))
                    close();
            }
        };

        if (show)
            window.addEventListener("mousedown", clickEvent);
        return () => {
            window.removeEventListener("mousedown", clickEvent);
        };
    }, [show]);

    const handleClick = (event) => {
        if (!show) setShow(true)
        else close();
        event.stopPropagation()
        event.preventDefault()
    };

    const close = () => { // đóng popup không clear
        setShow(false)
    }

    const onSuggest = () => {
        setShowRp(true)
        getAIGenerate({
            variables: {
                type,
                input_data: [{
                    category,
                    id_key,
                    info: '',
                    keywords: keyword,
                    sc_product_id,
                    store_id
                }]
            }
        })
    }

    const disable = loading || !keyword || loadingGenerate
    const disable_toggle = loading || !keyword
    return (
        <div ref={ref} className="d-flex">
            <div
                className={`btn d-flex align-items-center`}
                style={{
                    padding: "4px 8px",
                    borderRadius: "6px",
                    margin: "0 8px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 500,
                    color: disable_toggle ? "#B7B7B7" : "#FF5629",
                    border: disable_toggle ? "1px solid #B7B7B7" : "1px solid #FF5629",
                }}
                disabled={disable_toggle} // không có keyword hoặc đang xửl ý thì disable
                onClick={(e) => {
                    e.preventDefault()
                    e.preventDefault()
                    if (!disable_toggle)
                        getAIAnalyzeSeoScore({
                            variables: {
                                type,
                                input_data: [{
                                    category: category || '', // chấp nhận null
                                    id_key,
                                    info: '',
                                    keywords: keyword,
                                    sc_product_id,
                                    store_id
                                }]
                            }
                        })
                }}
            >
                {formatMessage({ defaultMessage: "Kiểm tra SEO" })}
                {loading && <>&nbsp;<AICircleProgress /></>}
            </div>
            {mapStatus?.[keyword] == 0 &&
                <div
                    onClick={handleClick}
                    ref={toggleRef}
                    className="px-4 py-1 cursor-pointer"
                    style={{ borderRadius: 32, background: "#FFCC004D", border: "1px solid #FFCC00", marginLeft: 4, fontSize: 13 }}>
                    {formatMessage({ defaultMessage: "Cần cải thiện" })}
                </div>}
            {mapStatus?.[keyword] == 1 &&
                <div
                    className="px-4 py-1"
                    style={{ borderRadius: 32, background: "#41E43233", border: "1px solid #41E432", marginLeft: 4, fontSize: 13 }}>
                    {formatMessage({ defaultMessage: "Đã tối ưu" })}
                </div>}
            <Overlay
                target={toggleRef.current}
                show={show}
                placement="bottom-start"
                container={ref}
                containerPadding={20}>
                {(props) => (
                    <div {...props}
                        ref={areaRef}
                        style={{ background: "#fff", width: 600, position: "absolute", zIndex: 10, borderRadius: 10, boxShadow: "0px 0px 30px 0px rgba(82, 63, 105, 0.05)", marginTop: "36px", overflow: "hidden" }}
                    >
                        <div style={{
                            padding: "16px",
                            fontSize: "20px",
                            fontWeight: 600,
                            display: "flex",
                            alignItems: "center",
                            background: "rgb(253, 243, 200)",
                        }}>
                            {formatMessage({ defaultMessage: "Các tiêu chí cần tối ưu SEO" })}
                            <RefButton />
                        </div>
                        <div>
                            {loading && <div className="w-100 d-flex justify-content-center mt-4"><AICircleProgress /></div>}
                            {
                                ((dataChecking?.scAIAnalyzeSeoScore?.list_success || [])?.find(_ => _?.id_key == id_key)?.failed_rules || []).map((item, index) => {
                                    return <div key={index} style={{ padding: "10px 20px", borderBottom: "1px solid #ebedf3", fontSize: 16, display: "flex" }}>
                                        <div>{index + 1}.</div>
                                        <div className="ml-1">{item?.reason}</div>
                                    </div>
                                })
                            }</div>
                        {!!showRp && <div className="p-4">
                            <div className="d-flex align-itenms-center mb-3 mt-4">
                                <AISuggestionIcon />
                                <span className="text-primary" style={{ fontStyle: "italic", fontSize: 16 }}>{loadingGenerate ? formatMessage({ defaultMessage: "Vui lòng đợi chút..." }) : formatMessage({ defaultMessage: "Kết quả gợi ý:" })}</span>
                            </div>
                            {!loadingGenerate && <>
                                {type == TYPE_DES && special_type != 1 &&
                                    <TextEditorNoFormik
                                        value={dataSuccess?.description_generated}
                                        initValue={dataSuccess?.description_generated}
                                        toolbar={{ options: [] }}
                                        toolbarClassName="d-none"
                                        cols={['', 'col-12']}
                                        disabled
                                    />
                                }
                                {type == TYPE_DES && special_type == 1 &&
                                    <TextEditorShopeeNoFormik
                                        value={dataSuccess?.description_extend}
                                        toolbar={{ options: [] }}
                                        disabled
                                        toolbarClassName="d-none"
                                        cols={['', 'col-12']}
                                    />
                                }
                                {type == TYPE_TITLE && <div className="p-4" style={{ borderRadius: "10px", border: "1px solid #ebedf3" }}>
                                    {(dataSuccess?.title_generated || [])?.map((t, idx) => {
                                        return (
                                            <label key={`item--${idx}`} className="radio mb-4 kkk" style={{ fontSize: 16 }}>
                                                <input
                                                    type="radio"
                                                    checked={selected == idx}
                                                    onClick={() => {
                                                        setSelected(idx)
                                                    }}
                                                // onChange={(e) => {
                                                // }}
                                                />
                                                <span></span>
                                                <div className="ml-2">{t}</div>
                                            </label>
                                        )
                                    })}</div>
                                }
                            </>}
                        </div>}
                        <div style={{ padding: "16px", display: "flex", justifyContent: "flex-end" }}>
                            {!showRp ?
                                <div
                                    className="btn btn-primary ml-3"
                                    disabled={disable}
                                    onClick={() => {
                                        onSuggest()
                                    }}
                                >
                                    <AISuggestionIcon fill="#fff" />
                                    {formatMessage({ defaultMessage: "Gợi ý" })}
                                </div> :
                                <>
                                    <div
                                        className="btn border-primary ml-3 text-primary"
                                        disabled={disable}
                                        onClick={() => {
                                            onSuggest()
                                        }}
                                    >
                                        <AISuggestionIcon />
                                        {formatMessage({ defaultMessage: "Gợi ý lại" })}
                                    </div>
                                    <div
                                        disabled={!dataSuccess || selected == -1 || disable}
                                        className="btn btn-primary ml-3"
                                        onClick={() => {
                                            if (!!dataSuccess) {
                                                if (type == TYPE_DES) {
                                                    setValue(special_type == 1 ? dataSuccess?.description_extend : dataSuccess.description_generated)
                                                }
                                                else if (type == TYPE_TITLE) {
                                                    const val = dataSuccess?.title_generated[selected]
                                                    setValue(val)
                                                }
                                                close()
                                            }
                                        }}
                                    >
                                        {formatMessage({ defaultMessage: "Áp dụng" })}
                                    </div>
                                </>}
                        </div>
                    </div>
                )}
            </Overlay>
        </div>)

}
export { AIChecking };
