import { useMutation } from "@apollo/client";
import { EditorState } from 'draft-js';
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { useIntl } from "react-intl";
import CreatableSelect from 'react-select/creatable';
import { TextEditorNoFormik } from "../_metronic/_partials/controls/forms/TextEditorNoFormik";
import { TextEditorShopeeNoFormik } from "../_metronic/_partials/controls/forms/TextEditorShopeeNoFormik";
import mutate_scAIGenerate from "../graphql/mutate_scAIGenerate";
import { TYPE_DES, TYPE_TITLE, getContent, handleDescriptionExtend, id_key } from "../utils/functionAI";
import CancelButton from "./CancelButton";

const AISuggestion = ({ type = TYPE_TITLE, category, keyword, setValue, shouldReset, setShouldReset, sc_product_id, special_type = 0, data_special_type, store_id }) => {
    const { formatMessage } = useIntl();
    const [show, setShow] = useState(false)
    const [dataSpecialType, setDataSpecialType] = useState(EditorState.createEmpty())
    const [selected, setSelected] = useState(-1)
    const [dataSuccess, setDataSuccess] = useState(null)
    const [keywords, setKeywords] = useState([]) // label, value
    const [showRp, setShowRp] = useState(false)

    const [getAIGenerate, { loading }] = useMutation(mutate_scAIGenerate, {
        fetchPolicy: "network-only",
        onCompleted: (data) => {
            const _ = data?.scAIGenerate?.list_success?.find(_ => _?.id_key == id_key)
            setDataSuccess({ ..._, description_extend: handleDescriptionExtend(_?.description_extend) })
            if (data?.scAIGenerate?.list_success?.length) setSelected(0) // default item đầu tiên sau khi gọi xong api
            else setSelected(-1)
        },
        onError: (() => {
            setSelected(-1)
        })
    });

    useEffect(() => {
        if (data_special_type && show) setDataSpecialType(data_special_type)
        if (keyword && show) setKeywords([{ value: keyword, label: keyword }])
        // if (!!keyword && show && !!shouldReset) {
        //     setShowRp(true)
        //     setShouldReset(false);
        //     getAIGenerate({
        //         variables: {
        //             type,
        //             input_data: [{
        //                 category: category || '', // kệ cho gọi ở đây chấp nhận null
        //                 id_key,
        //                 info: '',
        //                 keywords: keyword,
        //                 sc_product_id,
        //                 store_id
        //             }]
        //         }
        //     })
        // }
    }, [keyword, show, shouldReset, data_special_type])

    useEffect(() => {
        // nếu keyword bị thay đổi thì smới reset lại result
        if (!!shouldReset) {
            setDataSuccess(null) // reset
            setShowRp(false)
            setSelected(-1)
        }
    }, [shouldReset])

    const close = () => {
        setShow(false)
        setKeywords([])
    }

    const disable = loading || !keywords.length;

    return <>
        <OverlayTrigger
            overlay={
                <Tooltip>
                    {type == TYPE_TITLE ? formatMessage({ defaultMessage: "Tạo gợi ý tên sản phẩm" }) : formatMessage({ defaultMessage: "Tạo gợi ý mô tả sản phẩm" })}
                </Tooltip>
            }
        >
            <div style={{ margin: "0 6px", cursor: "pointer" }} onClick={(event) => {
                event.stopPropagation()
                event.preventDefault()
                setShow(true)
            }}>
                <AISuggestionIcon />
            </div>
        </OverlayTrigger>
        <Modal show={show} onHide={() => { close() }} aria-labelledby="example-modal-sizes-title-lg" size="lg" style={{ borderRadius: "10px" }}>
            <Modal.Header style={{ background: "#ebedf3", borderBottom: "1px solid #ebedf3" }} closeButton>
                <Modal.Title style={{ fontSize: "20px", fontWeight: 600 }} className="d-flex align-items-center justify-content-between w-100">
                    <div className="d-flex align-items-center">
                        {type == TYPE_TITLE ? formatMessage({ defaultMessage: "Gợi ý tên sản phẩm" }) : formatMessage({ defaultMessage: "Gợi ý mô tả sản phẩm" })}
                        {loading && <AICircleProgress />}
                    </div>
                    <CancelButton onClick={() => { close() }} />
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="pt-0">
                <label className="col-form-label d-flex align-items-center" style={{ fontSize: 16 }}>
                    {formatMessage({ defaultMessage: 'Nhập từ khoá' })}
                </label>
                {type == TYPE_DES ?
                    (special_type != 1 ? <TextEditorNoFormik
                        value={keywords?.[0]?.value}
                        initValue={keyword}
                        toolbar={{ options: [] }}
                        toolbarClassName="d-none"
                        cols={['', 'col-12']}
                        setValue={(val) => {
                            if (!val) { setKeywords([]); return; }
                            setKeywords([{ value: val, label: val }])
                        }}
                    /> :
                        <TextEditorShopeeNoFormik
                            value={dataSpecialType}
                            toolbar={{ options: [] }}
                            toolbarClassName="d-none"
                            cols={['', 'col-12']}
                            setValue={(v) => {
                                const val = getContent(v, special_type)
                                setDataSpecialType(v)
                                setKeywords([{ value: val, label: val }])
                            }}
                        />
                    )
                    :
                    <CreatableSelect
                        isMulti
                        isClearable
                        isDisabled={loading}
                        value={keywords}
                        placeholder=""
                        styles={{
                            indicatorsContainer: (baseStyles, state) => ({
                                ...baseStyles,
                                display: "none"
                            })
                        }}
                        onChange={async value => {
                            if (!value) { setKeywords([]); return; }
                            setKeywords(value)
                        }}
                        options={[]}
                        formatCreateLabel={(inputValue) => formatMessage({ defaultMessage: "keyword: {value}" }, { value: inputValue })}
                    />
                }
                {!keywords.length && <div className="text-primary" style={{ fontSize: "12px" }}>{formatMessage({ defaultMessage: "Vui lòng nhập từ khoá" })}</div>}
                {!!showRp &&
                    <>
                        <div className="d-flex align-itenms-center mb-3 mt-4">
                            <AISuggestionIcon />
                            <span className="text-primary" style={{ fontStyle: "italic", fontSize: 16 }}>{loading ? formatMessage({ defaultMessage: "Vui lòng đợi chút..." }) : formatMessage({ defaultMessage: "Kết quả gợi ý:" })}</span>
                        </div>
                        {!loading && <>
                            {type == TYPE_DES && special_type != 1 &&
                                <TextEditorNoFormik
                                    value={dataSuccess?.description_generated}
                                    initValue={dataSuccess?.description_generated}
                                    toolbar={{ options: [] }}
                                    disabled
                                    toolbarClassName="d-none"
                                    cols={['', 'col-12']}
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
                                        <label key={`item--${idx}`} className="radio mb-4" style={{ fontSize: 16 }}>
                                            <input
                                                type="radio"
                                                checked={selected == idx}
                                                onChange={(e) => {
                                                    setSelected(idx)
                                                }}
                                            />
                                            <span></span>
                                            <div className="ml-2">{t}</div>
                                        </label>
                                    )
                                })}</div>
                            }
                        </>}
                    </>
                }
            </Modal.Body>
            <Modal.Footer className="d-block">
                <div className="d-flex justify-content-end">
                    {!showRp ? <button
                        className="btn btn-primary ml-3"
                        onClick={() => {
                            if (!keywords.map(kw => kw.value.trim()).filter(Boolean).join(", ")) return;
                            setShowRp(true)
                            getAIGenerate({
                                variables: {
                                    type,
                                    input_data: [{
                                        category,
                                        id_key: 1,
                                        info: '',
                                        keywords: keywords.map(_ => _?.value)?.join(", "),
                                        sc_product_id,
                                        store_id
                                    }]
                                }
                            })
                        }}
                        disabled={!keywords.map(kw => kw.value.trim()).filter(Boolean).join(", ")}
                    >
                        <AISuggestionIcon fill="#fff" />
                        {formatMessage({ defaultMessage: "Gợi ý" })}
                    </button> :
                        <>
                            <button
                                className="btn border-primary ml-3 text-primary"
                                disabled={disable}
                                onClick={() => {
                                    setShowRp(true)
                                    getAIGenerate({
                                        variables: {
                                            type,
                                            input_data: [{
                                                category,
                                                id_key: 1,
                                                info: '',
                                                keywords: keywords.map(_ => _?.value)?.join(", "),
                                                sc_product_id,
                                                store_id
                                            }]
                                        }
                                    })
                                }}
                            >
                                <AISuggestionIcon />
                                {formatMessage({ defaultMessage: "Gợi ý lại" })}
                            </button>
                            <button
                                className="btn btn-primary ml-3"
                                onClick={() => {
                                    if (!!dataSuccess) {
                                        if (type == TYPE_DES) {
                                            // if (keyword != dataSuccess[0].info_generated) 
                                            setShouldReset(true);
                                            setValue(special_type == 1 ? dataSuccess?.description_extend : dataSuccess.description_generated)
                                        }
                                        else if (type == TYPE_TITLE) {
                                            const val = dataSuccess?.title_generated[selected]
                                            if (keyword != val) setShouldReset(true);
                                            setValue(val)
                                        }
                                        close()
                                    }
                                }}
                                disabled={!dataSuccess || selected == -1 || loading}
                            >
                                {formatMessage({ defaultMessage: "Áp dụng" })}
                            </button>
                        </>}
                </div>
                <div className="d-flex mt-4 w-100 px-4 pt-2"
                    style={{
                        borderRadius: "12px",
                        background: "rgba(255, 86, 41, 0.12)",
                        borderTop: "4px solid #FF5629"
                    }}>
                    <AISuggestionIcon />
                    <div className="pl-2">
                        {formatMessage({ defaultMessage: "Bạn có thể cung cấp đầy đủ thông tin sau để AI có thể tối ưu nội dung:" })}
                        <ul className="pl-4" style={{ listStyleType: "disc" }}>
                            <li>{formatMessage({ defaultMessage: "Tên sản phẩm (Vd: Laptop Thinkpad X1,...)" })}</li>
                            <li>{formatMessage({ defaultMessage: "Ngành hàng" })}</li>
                            <li>{formatMessage({ defaultMessage: "Đặc điểm nổi bật" })}</li>
                        </ul>
                    </div>
                </div>
            </Modal.Footer>
        </Modal>
    </>

}

const AISuggestionIcon = ({ fill = "#FF5629" }) => {
    return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9.92809 3.34409L10.5303 5.01659C11.1993 6.87284 12.6611 8.33459 14.5173 9.00359L16.1898 9.60584C16.3406 9.66059 16.3406 9.87434 16.1898 9.92834L14.5173 10.5306C12.6611 11.1996 11.1993 12.6613 10.5303 14.5176L9.92809 16.1901C9.87334 16.3408 9.65959 16.3408 9.60559 16.1901L9.00334 14.5176C8.33434 12.6613 6.87259 11.1996 5.01634 10.5306L3.34384 9.92834C3.19309 9.87359 3.19309 9.65984 3.34384 9.60584L5.01634 9.00359C6.87259 8.33459 8.33434 6.87284 9.00334 5.01659L9.60559 3.34409C9.65959 3.19259 9.87334 3.19259 9.92809 3.34409Z" fill={fill} />
        <path d="M17.1953 11.1341L17.5005 11.9809C17.8395 12.9206 18.5798 13.6609 19.5195 13.9999L20.3663 14.3051C20.4428 14.3329 20.4428 14.4409 20.3663 14.4686L19.5195 14.7739C18.5798 15.1129 17.8395 15.8531 17.5005 16.7929L17.1953 17.6396C17.1675 17.7161 17.0595 17.7161 17.0318 17.6396L16.7265 16.7929C16.3875 15.8531 15.6473 15.1129 14.7075 14.7739L13.8608 14.4686C13.7843 14.4409 13.7843 14.3329 13.8608 14.3051L14.7075 13.9999C15.6473 13.6609 16.3875 12.9206 16.7265 11.9809L17.0318 11.1341C17.0595 11.0569 17.1683 11.0569 17.1953 11.1341Z" fill={fill} />
        <path d="M7.17379 15.7354L7.40788 16.3848C7.66785 17.1054 8.23553 17.6731 8.9562 17.9331L9.60556 18.1672C9.66422 18.1885 9.66422 18.2713 9.60556 18.2926L8.9562 18.5266C8.23553 18.7866 7.66785 19.3543 7.40788 20.075L7.17379 20.7243C7.15251 20.783 7.06968 20.783 7.0484 20.7243L6.81431 20.075C6.55434 19.3543 5.98666 18.7866 5.26599 18.5266L4.61663 18.2926C4.55797 18.2713 4.55797 18.1885 4.61663 18.1672L5.26599 17.9331C5.98666 17.6731 6.55434 17.1054 6.81431 16.3848L7.0484 15.7354C7.06968 15.6767 7.15308 15.6767 7.17379 15.7354Z" fill={fill} />
    </svg>
}

const AICircleProgress = () => {
    return (
        <div className="circle-progress">
            <div className="rotate-ifinite" />
        </div>
    );
};

const RefButton = ({ onClick }) => {
    return <div className="ml-2 d-flex align-items-center" onClick={onClick}>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-info-circle-fill" viewBox="0 0 16 16">
            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2" />
        </svg>
    </div>
}

export { AICircleProgress, AISuggestion, AISuggestionIcon, RefButton };

