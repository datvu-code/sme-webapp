// import { useMutation } from "@apollo/client";
// import { useEffect, useRef, useState } from "react";
// import Form from 'react-bootstrap/Form';
// import Overlay from "react-bootstrap/Overlay";
// import { useIntl } from "react-intl";
// import mutate_scAIAnalyzeSeoScore from "../graphql/mutate_scAIAnalyzeSeoScore";
// import mutate_scAIGenerate from "../graphql/mutate_scAIGenerate";
// import { AISuggestionIcon, AICircleProgress, RefButton } from "./AISuggestion";
// import { TYPE_DES, TYPE_TITLE, id_key } from "../utils/functionAI";

// /** Đang xử lý theo case lẻ nên dùng luôn id_key để xử lý còn xử lý hàng loạt thì cần ids_key */
// const AIChecking = ({ type = TYPE_TITLE, category, keyword, setValue }) => {
//     const ref = useRef(null);
//     const areaRef = useRef(null);
//     const toggleRef = useRef(null);
//     const [show, setShow] = useState(false);
//     const { formatMessage } = useIntl();
//     const [selected, setSelected] = useState(-1)
//     const [mapStatus, setMapStatus] = useState({})
//     const [list_success, set_list_success] = useState([])
//     const [showRp, setShowRp] = useState(false)

//     const [getAIAnalyzeSeoScore, { data: dataChecking, loading }] = useMutation(mutate_scAIAnalyzeSeoScore, {
//         fetchPolicy: "no-cache",
//         onCompleted: (data) => {
//             const _score = (data?.scAIAnalyzeSeoScore?.list_success || [])?.find(_ => _?.id_key == id_key)?.score || ""; // string like "5/12"
//             const scores = _score.split("/");
//             let status = -1;
//             if (scores.length == 2 && scores[1] == scores[0]) status = 1
//             setMapStatus(prev => ({ ...prev, [keyword]: status }))
//         }
//     });

//     const [getAIGenerate, { loading: loadingGenerate }] = useMutation(mutate_scAIGenerate, {
//         fetchPolicy: "no-cache",
//         onCompleted: (data) => {
//             set_list_success((data?.scAIGenerate?.list_success || [])?.slice(0, 3))
//             if (!!data?.scAIGenerate?.list_success?.length) setSelected(id_key)
//             else setSelected(-1)
//         },
//         onError: () => {
//             setSelected(-1)
//         }
//     });

//     useEffect(() => {
//         const clickEvent = (e) => {
//             if (e.target) {
//                 if (!areaRef.current?.contains(e.target) && !toggleRef.current?.contains(e.target))
//                     close();
//             }
//         };

//         if (show)
//             window.addEventListener("mousedown", clickEvent);
//         return () => {
//             window.removeEventListener("mousedown", clickEvent);
//         };
//     }, [show]);

//     const handleClick = (event) => {
//         if (!show) setShow(true)
//         else close();
//         event.stopPropagation()
//         event.preventDefault()
//     };

//     const close = () => { // đóng popup không clear
//         setShow(false)
//     }

//     const onSuggest = () => {
//         setShowRp(true)
//         getAIGenerate({
//             variables: {
//                 type,
//                 input_data: [{
//                     category,
//                     id_key,
//                     info: '',
//                     keywords: keyword
//                 }]
//             }
//         })
//     }

//     const disable = loading || !keyword || loadingGenerate
//     const disable_toggle = loading || !keyword
//     return (
//         <div ref={ref} className="d-flex">
//             <div
//                 className={`btn d-flex align-items-center`}
//                 style={{
//                     padding: "4px 8px",
//                     borderRadius: "6px",
//                     margin: "0 8px",
//                     cursor: "pointer",
//                     fontSize: "13px",
//                     fontWeight: 500,
//                     color: disable_toggle ? "#B7B7B7" : "#FF5629",
//                     border: disable_toggle ? "1px solid #B7B7B7" : "1px solid #FF5629",
//                 }}
//                 disabled={disable_toggle} // không có keyword hoặc đang xửl ý thì disable
//                 onClick={(e) => {
//                     e.preventDefault()
//                     e.preventDefault()
//                     if (!disable_toggle)
//                         getAIAnalyzeSeoScore({
//                             variables: {
//                                 type,
//                                 input_data: [{
//                                     category: category || '', // chấp nhận null
//                                     id_key,
//                                     info: '',
//                                     keywords: keyword
//                                 }]
//                             }
//                         })
//                 }}
//             >
//                 {formatMessage({ defaultMessage: "Kiểm tra SEO" })}
//                 {loading && <>&nbsp;<AICircleProgress /></>}
//             </div>
//             {mapStatus?.[keyword] == -1 &&
//                 <div
//                     onClick={handleClick}
//                     ref={toggleRef}
//                     className="px-4 py-1 cursor-pointer"
//                     style={{ borderRadius: 32, background: "#FFCC004D", border: "1px solid #FFCC00", marginLeft: 4, fontSize: 13 }}>
//                     {formatMessage({ defaultMessage: "Cần tối ưu" })}
//                 </div>}
//             {mapStatus?.[keyword] == 1 &&
//                 <div
//                     className="px-4 py-1"
//                     style={{ borderRadius: 32, background: "#41E43233", border: "1px solid #41E432", marginLeft: 4, fontSize: 13 }}>
//                     {formatMessage({ defaultMessage: "Đã tối ưu" })}
//                 </div>}
//             <Overlay
//                 target={toggleRef.current}
//                 show={show}
//                 placement="bottom-start"
//                 container={ref}
//                 containerPadding={20}>
//                 {(props) => (
//                     <div {...props} ref={areaRef} style={{ background: "#fff", width: 600, position: "absolute", zIndex: 10, borderRadius: 10, boxShadow: "0px 0px 30px 0px rgba(82, 63, 105, 0.05)", marginTop: "36px", overflow: "hidden" }} onClick={(event) => {
//                         event.stopPropagation()
//                         event.preventDefault()
//                     }}>
//                         <div style={{
//                             padding: "16px",
//                             fontSize: "20px",
//                             fontWeight: 600,
//                             display: "flex",
//                             alignItems: "center",
//                             background: "rgb(253, 243, 200)",
//                         }}>
//                             {formatMessage({ defaultMessage: "Các tiêu chí cần tối ưu SEO" })}
//                             <RefButton />
//                         </div>
//                         <div>
//                             {loading && <div className="w-100 d-flex justify-content-center mt-4"><AICircleProgress /></div>}
//                             {
//                                 ((dataChecking?.scAIAnalyzeSeoScore?.list_success || [])?.find(_ => _?.id_key == id_key)?.failed_rules || []).map((item, index) => {
//                                     return <div key={index} style={{ padding: "10px 20px", borderBottom: "1px solid #ebedf3", fontSize: 16, display: "flex" }}>
//                                         <div>{index + 1}.</div>
//                                         <div className="ml-1">{item?.reason}</div>
//                                     </div>
//                                 })
//                             }</div>
//                         {!!showRp && <div className="p-4">
//                             <div className="d-flex align-itenms-center mb-3 mt-4">
//                                 <AISuggestionIcon />
//                                 <span className="text-primary" style={{ fontStyle: "italic", fontSize: 16 }}>{loadingGenerate ? formatMessage({ defaultMessage: "Vui lòng đợi chút..." }) : formatMessage({ defaultMessage: "Kết quả gợi ý:" })}</span>
//                             </div>
//                             {!loadingGenerate && <div className="p-4" style={{ borderRadius: "10px", border: "1px solid #ebedf3" }}>
//                                 {list_success?.map((item, idx) => {
//                                     if (type == TYPE_DES) {
//                                         return <Form.Control as="textarea" placeholder="" value={item.info_generated} style={{ height: '200px', border: "none", background: "#fff", padding: 0 }} disabled />
//                                     }
//                                     return (
//                                         <label key={`item--${idx}`} className="radio mb-4" style={{ fontSize: 16 }}>
//                                             <input
//                                                 type="radio"
//                                                 checked={selected == item.id_key}
//                                                 onChange={(e) => {
//                                                     setSelected(item.id_key)
//                                                 }}
//                                             />
//                                             <span></span>
//                                             <div className="ml-2">{item.info_generated}</div>
//                                         </label>
//                                     )
//                                 })}
//                             </div>}
//                         </div>}
//                         <div style={{ padding: "16px", display: "flex", justifyContent: "flex-end" }}>
//                             {!showRp ?
//                                 <button
//                                     className="btn btn-primary ml-3"
//                                     disabled={disable}
//                                     onClick={() => {
//                                         onSuggest()
//                                     }}
//                                 >
//                                     <AISuggestionIcon fill="#fff" />
//                                     {formatMessage({ defaultMessage: "Gợi ý" })}
//                                 </button> :
//                                 <>
//                                     <button
//                                         className="btn border-primary ml-3 text-primary"
//                                         disabled={disable}
//                                         onClick={() => {
//                                             onSuggest()
//                                         }}
//                                     >
//                                         <AISuggestionIcon />
//                                         {formatMessage({ defaultMessage: "Gợi ý lại" })}
//                                     </button>
//                                     <button
//                                         disabled={!list_success?.length || selected == -1 || disable}
//                                         className="btn btn-primary ml-3"
//                                         onClick={() => {
//                                             if (!!list_success?.length) {
//                                                 if (type == TYPE_DES) {
//                                                     setValue(list_success[0].info_generated)
//                                                 }
//                                                 else if (type == TYPE_TITLE) {
//                                                     const val = list_success?.find(_ => _?.id_key == selected);
//                                                     setValue(val?.info_generated)
//                                                 }
//                                                 close()
//                                             }
//                                         }}
//                                     >
//                                         {formatMessage({ defaultMessage: "Áp dụng" })}
//                                     </button>
//                                 </>}
//                         </div>

//                     </div>
//                 )}
//             </Overlay>
//         </div>)

// }


// export { AIChecking };
