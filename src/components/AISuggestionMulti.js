import { useMutation } from "@apollo/client";
import Table from 'rc-table';
import { useEffect, useRef, useState } from "react";
import Form from 'react-bootstrap/Form';
import Modal from "react-bootstrap/Modal";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { useIntl } from "react-intl";
import { Checkbox } from "../_metronic/_partials/controls";
import mutate_scAIGenerate from "../graphql/mutate_scAIGenerate";
import { AICircleProgress, AISuggestionIcon, RefButton } from "./AISuggestion";
import CancelButton from "./CancelButton";
import InfoProduct from "./InfoProduct";
import { TYPE_DES, TYPE_TITLE, getCategoryName, id_key, getContent, handleDescriptionExtend } from "../utils/functionAI";
import { TextEditorNoFormik } from "../_metronic/_partials/controls/forms/TextEditorNoFormik";
import { TextEditorShopeeNoFormik } from "../_metronic/_partials/controls/forms/TextEditorShopeeNoFormik";

const NUM_OF_RQ = 10;
/**
 ** type: name / description
 ** values: được gắn theo index của product trong danh sách
 ** key_value: CHỈ CÓ 1 PHẦN TỬ THÔI NHA
 */

const AISuggestionMulti = ({ type = TYPE_TITLE, products, setValue, values, key_value = [''] }) => {
    const { formatMessage } = useIntl();
    const [show, setShow] = useState(false)
    const [keywords, setKeywords] = useState({})
    const [pSelected, setPSelected] = useState([])
    const [loadings, setLoadings] = useState({})
    const [suggests, setSuggests] = useState({})
    const [confirm, setShowConfirm] = useState(false)
    const [stamp, setStamp] = useState(0) // cái này dể giúp re-render lại khi update processing thôi
    const processing = useRef(false)
    const refProducts = useRef([])
    const queue = useRef([])
    const [description, setDescriptions] = useState({})
    const mapKeywordWithSuggest = useRef({}) // lưu maping giữa keyword và suggest để check xem gọi api tiếp hay không, bị clear khi switch sang step 3, vì title đang trả về mảng 3 kq, còn mô tả thì chỉ trả về 1, nên trong này lưu value là ds các kết quả, khi bấm gợi ý thì lấy kq trong này ra để hiện luôn, nếu trong này trống thì mới gọi api
    const isSelectAll = pSelected.length == products.length && pSelected.length > 0

    const getResult = (res, type, special_type) => {
        let result = '';
        if (type == TYPE_TITLE) {
            result = res?.title_generated?.[0] || ''
        }
        if (type == TYPE_DES && special_type == 1) {
            result = handleDescriptionExtend(res?.description_extend)
        }
        if (type == TYPE_DES && special_type != 1) {
            result = res?.description_generated || ''
        }
        return result
    }

    useEffect(() => {
        // products, values, key_value là các giá trị không thay đổi khi mà show = true nên chỗ này tạm coi không có vđề gì, chỉ đi vào case true 1 lần duy nhất khi mở popup
        if (!!show) {
            let _kw = {};
            let _l = {};
            let _description = {};
            const _pSelected = (products || []).filter((p, idx) => {
                const pid = p?.raw?.id;
                const special_type = p?.channel?.special_type
                const __kw = key_value.map(k => {
                    if (type == TYPE_DES) {
                        _description[pid] = values[k + "_" + idx] //key_value chỉ có 1 phần tử
                    }
                    return getContent(values[k + "_" + idx], special_type).trim()
                }).filter(_ => _).join(", ") // vì phần description có dạng html nên phát sinh case không có nội dung mà chỉ có thẻ <p></p>
                _kw[pid] = __kw
                _l[pid] = !!__kw
                return !!__kw // chỉ chọn những cái có kw thôi
            })
            setDescriptions(_description)
            setPSelected(_pSelected) // default tích all những sp có keyword
            refProducts.current = [...products] // trường hợp tắt popup và xoá bớt sp rồi mở lại
            mapKeywordWithSuggest.current = {} // làm mới
            setKeywords(_kw)
            if (processing.current == false) { // block khi đang xử lý mà tắt popup xong mở lại
                setLoadings(_l) // loading all vì rq all, và chỉ loading khi xử lý
                onSuggest(_pSelected, _kw) // rq all
            }
        }
    }, [show, products, values, key_value])

    const [getAIGenerate] = useMutation(mutate_scAIGenerate, {
        fetchPolicy: "network-only",
    });

    /** api này sẽ thực hiện cực lâu nên sẽ chia ra làm nhiều lần gọi mỗi lần gọi 5 rq, mỗi rq chỉ lấy data cho 1 đơn vị */
    const onSuggest = (_products, _keywords) => {
        processing.current = true
        queue.current = [..._products];

        for (let i = 0; i < NUM_OF_RQ; i++) {
            processWithLimit(_keywords) // tạo ra 5 thread chạy 'song song', mỗi thread gọi lần lượt api generate
        }
    }

    /** gọi theo kiểu đệ quy, để giả lập 5 luồng call api tuần tự chạy đồng thời đồng thời tuần */
    async function processWithLimit(_keywords) {
        if (!!queue.current.length) {
            let _product = queue.current.shift();
            while (true) {
                const _id = _product.raw.id;
                if (refProducts.current.find(p => p?.raw?.id == _id)) break; // nếu sp này còn trong ds sp cần sửa
                else {
                    // nếu đã bị xoá thì duyệt đến sp tiếp theo
                    _product = queue.current.shift();
                    if (!_product) {
                        // nếu không còn sp trong queue thì kết thúc thread này
                        setLoadings(prev => ({ ...prev, [_id]: false })) // làm như này để toàn bộ các key bị loading sẽ được gán về trạng thái false để còn biết là đã xử lý xong hết chưa
                        return;
                    }
                    else {
                        setLoadings(prev => ({ ...prev, [_id]: false }))
                    }
                }
            }
            // đầu ra ở đây luôn có _product
            let category = getCategoryName(_product);
            const id = _product.raw.id
            const special_type = _product?.channel?.special_type
            const _key = `${id}_${_keywords[id]}`
            if (!!mapKeywordWithSuggest.current[_key]?.length) {
                // mô tả chỉ trả về 1 nên sẽ không bao giờ rơi vào case này, sau nếu có update trả về nhiều thì cần xử lý lại chỗ này để update snapshot
                const __ = mapKeywordWithSuggest.current[_key]?.shift(); // lấy ra phần tử đầu tiên và xoá bỏ nó
                setSuggests(prev => ({ ...prev, [id]: __ }))
                setLoadings(prev => ({ ...prev, [id]: false }))
                processWithLimit(_keywords)
            }
            else {
                getAIGenerate({
                    variables: {
                        type,
                        input_data: [{
                            category,
                            id_key,
                            info: '',
                            keywords: _keywords[id],
                            store_id: _product?.channel?.value
                        }]
                    }
                }).then(({ data }) => {
                    const _ = data?.scAIGenerate?.list_success?.find(_ => _?.id_key == id_key)
                    const result = getResult(_, type, special_type);
                    updateMapKeywordWithResult(_, type, special_type, _key)
                    setSuggests(prev => ({ ...prev, [id]: result }))
                    // _setSuggests(prev => ({ ...prev, [id]: { ..._, description_extend: handleDescriptionExtend(_?.description_extend) } }))
                }).finally(() => {
                    processWithLimit(_keywords)
                    setLoadings(prev => ({ ...prev, [id]: false }))
                });
            }
        }
    }

    const updateMapKeywordWithResult = (res, type, special_type, key) => {
        if (type == TYPE_TITLE) {
            mapKeywordWithSuggest.current[key] = (res?.title_generated || [])?.slice(1, res?.title_generated?.length || 0)// title trả về tối đa 3 kq nên gán luôn như này được (bỏ đi kq đầu tiên vì nó đã được sử dụng)
        }
        if (type == TYPE_DES && special_type == 1) {
            mapKeywordWithSuggest.current[key] = []
        }
        if (type == TYPE_DES && special_type != 1) {
            mapKeywordWithSuggest.current[key] = []
        }
    }

    useEffect(() => {
        if (!!processing.current && !!Object.values(loadings).length) {
            processing.current = Object.values(loadings).reduce((v, i) => {
                return v || i
            }, false)
            setStamp(Date.now())
        }
    }, [loadings])

    return <>
        <OverlayTrigger
            overlay={
                <Tooltip>
                    {type == TYPE_TITLE ? formatMessage({ defaultMessage: "Tạo gợi ý tên sản phẩm" }) : formatMessage({ defaultMessage: "Tạo gợi ý mô tả sản phẩm" })}
                </Tooltip>
            }
        >
            <div className="d-flex cursor-pointer" style={{ margin: "0 6px" }} onClick={(event) => {
                event.preventDefault()
                setShow(true)
            }}>
                <AISuggestionIcon />
            </div>
        </OverlayTrigger>
        <Modal centered show={show} onHide={() => { setShow(false) }} aria-labelledby="example-modal-sizes-title-lg" size="xl" style={{ borderRadius: "10px", zIndex: 1040 }}>
            <Modal.Header style={{ background: "#ebedf3", borderBottom: "1px solid #ebedf3" }} closeButton>
                <Modal.Title style={{ fontSize: "20px", fontWeight: 600 }} className="d-flex align-items-center justify-content-between w-100">
                    <div className="d-flex align-items-center">
                        {type == TYPE_TITLE ? formatMessage({ defaultMessage: "Gợi ý tên sản phẩm" }) : formatMessage({ defaultMessage: "Gợi ý mô tả sản phẩm" })}
                        <RefButton />
                    </div>
                    <CancelButton onClick={() => { setShow(false) }} />
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="pt-0">
                <label className="col-form-label d-flex align-items-center" style={{ fontSize: 13 }}>
                    {formatMessage({ defaultMessage: 'Đã chọn:' })}&nbsp;
                    <strong>{pSelected.length}/{products?.length}</strong>
                </label>
                <Table
                    style={{}}
                    className="upbase-table"
                    columns={[
                        {
                            title: <div className="d-flex align-items-center">
                                <div className="mr-2">
                                    <Checkbox
                                        size="checkbox-md"
                                        inputProps={{
                                            'aria-label': 'checkbox',
                                        }}
                                        isSelected={isSelectAll}
                                        onChange={e => {
                                            if (isSelectAll) {
                                                setPSelected([])
                                            } else {
                                                setPSelected(products)
                                            }
                                        }}
                                    />
                                </div>
                                <span>{formatMessage({ defaultMessage: 'Thông tin sản phẩm' })}</span>
                            </div>,
                            dataIndex: 'info',
                            key: 'info',
                            align: 'left',
                            width: '30%',
                            render: (_item, record) => {
                                return <div className="d-flex">
                                    <Checkbox
                                        size='checkbox-md'
                                        className="mr-2"
                                        inputProps={{
                                            'aria-label': 'checkbox',
                                        }}
                                        isSelected={pSelected.some(_p => _p?.raw?.id == record?.raw?.id)}
                                        onChange={e => {
                                            if (pSelected.some((_p) => _p?.raw?.id == record?.raw?.id)) {
                                                setPSelected(prev => prev.filter((_p) => _p?.raw?.id != record?.raw?.id));
                                            } else {
                                                setPSelected(prev => prev.concat([record]));
                                            }
                                        }}
                                    />
                                    <div className="d-flex w-100">
                                        <img src={record?.productFiles[0]?.source} style={{ width: 80, height: 80, cursor: 'pointer' }} />
                                        <div className='w-100 ml-2'>
                                            <InfoProduct
                                                short={true}
                                                sku={record?.raw?.sku}
                                                productOrder={true}
                                                {...(type == TYPE_DES ? { name: record?.raw?.name } : {})}
                                            />
                                            <div className="d-flex align-items-center">
                                                <img src={record?.channel?.logo || ''} style={{ width: 15, height: 15 }} />
                                                <span className="pl-2">{record?.channel?.label || ''}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            }
                        },
                        {
                            title: type == TYPE_DES ? formatMessage({ defaultMessage: 'Mô tả' }) : formatMessage({ defaultMessage: 'Tên sản phẩm' }),
                            dataIndex: 'name',
                            key: 'name',
                            align: 'left',
                            width: '35%',
                            render: (_item, record, idx) => {
                                const k = record.raw.id;
                                const special_type = record?.channel?.special_type
                                const initValue = values[key_value[0] + "_" + idx]
                                return <div>
                                    {type == TYPE_DES && special_type != 1 && // html
                                        <TextEditorNoFormik
                                            value={description[k]}
                                            initValue={initValue}
                                            toolbar={{ options: [] }}
                                            toolbarClassName="d-none"
                                            cols={['', 'col-12']}
                                            editorClassName='border-none p-0 max-h-200px max-w-350px'
                                            setValue={(v) => {
                                                const val = getContent(v, special_type)
                                                setDescriptions(prev => ({ ...prev, [k]: v }))
                                                setKeywords(prev => ({ ...prev, [k]: val }))
                                            }}
                                        />
                                    }
                                    {type == TYPE_DES && special_type == 1 && // html + image
                                        <TextEditorShopeeNoFormik
                                            value={description[k]}
                                            toolbar={{ options: [] }}
                                            toolbarClassName="d-none"
                                            cols={['', 'col-12']}
                                            editorClassName='border-none p-0 max-h-200px max-w-350px'
                                            setValue={(v) => {
                                                const val = getContent(v, special_type)
                                                setDescriptions(prev => ({ ...prev, [k]: v }))
                                                setKeywords(prev => ({ ...prev, [k]: val }))
                                            }}
                                        />
                                    }
                                    {type == TYPE_TITLE &&
                                        <Form.Control as="textarea" placeholder="" value={keywords[k]} style={{ height: '100px', background: "#fff" }}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setKeywords(prev => ({ ...prev, [k]: val }))
                                            }} />
                                    }
                                </div>
                            }
                        },
                        {
                            title: <span className="text-primary">{formatMessage({ defaultMessage: 'Gợi ý' })}</span>,
                            dataIndex: 'suggest',
                            key: 'suggest',
                            align: 'left',
                            width: '35%',
                            render: (_item, record) => {
                                const k = record.raw.id;
                                const disabled = !keywords[k] && !loadings[k]
                                const special_type = record?.channel?.special_type
                                const suggestedValue = suggests[k];
                                return <div className="d-flex align-items-center">
                                    <OverlayTrigger
                                        overlay={
                                            <Tooltip>
                                                {type == TYPE_TITLE ? formatMessage({ defaultMessage: "Tạo gợi ý tên sản phẩm" }) : formatMessage({ defaultMessage: "Tạo gợi ý mô tả sản phẩm" })}
                                            </Tooltip>
                                        }
                                    >
                                        <div className="d-flex align-items-center mr-2 justify-content-center cursor-pointer"
                                            style={{ width: 44, height: 44, background: disabled ? "#ebedf3" : "#FE56291A", borderRadius: 4, flex: "none" }}
                                            onClick={() => {
                                                if (!disabled) {
                                                    setLoadings(prev => ({ ...prev, [k]: true }))
                                                    const _key = `${k}_${keywords[k]}`
                                                    const category = getCategoryName(record)
                                                    if (!!mapKeywordWithSuggest.current[_key]?.length) {
                                                        // mô tả chỉ trả về 1 nên sẽ không bao giờ rơi vào case này, sau nếu có update trả về nhiều thì cần xử lý lại chỗ này để update snapshot
                                                        const __ = mapKeywordWithSuggest.current[_key]?.shift(); // lấy ra phần tử đầu tiên và xoá bỏ nó
                                                        setSuggests(prev => ({ ...prev, [k]: __ }))
                                                        setLoadings(prev => ({ ...prev, [k]: false }))
                                                    }
                                                    else {
                                                        getAIGenerate({
                                                            variables: {
                                                                type,
                                                                input_data: [{
                                                                    category,
                                                                    id_key,
                                                                    info: '',
                                                                    keywords: keywords[k],
                                                                    store_id: record?.channel?.value
                                                                }]
                                                            }
                                                        }).then(({ data }) => {
                                                            const _ = data?.scAIGenerate?.list_success?.find(_ => _?.id_key == id_key)
                                                            const result = getResult(_, type, special_type);
                                                            updateMapKeywordWithResult(_, type, special_type, _key)
                                                            setSuggests(prev => ({ ...prev, [k]: result }))
                                                            // _setSuggests(prev => ({ ...prev, [k]: { ..._, description_extend: handleDescriptionExtend(_?.description_extend) } }))
                                                        }).finally(() => {
                                                            setLoadings(prev => ({ ...prev, [k]: false }))
                                                        })
                                                    }
                                                }
                                            }}>
                                            {!!loadings[k] ? <AICircleProgress /> : <AISuggestionIcon />}
                                        </div>
                                    </OverlayTrigger>
                                    {
                                        loadings[k] ? <div className='d-flex align-items-center justify-content-center w-100'>
                                            <AICircleProgress /> &nbsp;{formatMessage({ defaultMessage: "Đang gợi ý nội dung..." })}
                                        </div> :
                                            <>
                                                {type == TYPE_DES && special_type != 1 && // html
                                                    <TextEditorNoFormik
                                                        value={suggestedValue} //_suggests[k]?.description_generated
                                                        initValue={suggestedValue}//_suggests[k]?.description_generated
                                                        toolbar={{ options: [] }}
                                                        disabled
                                                        toolbarClassName="d-none"
                                                        cols={['', 'col-12']}
                                                        editorClassName='border-none p-0 max-h-200px max-w-275px'
                                                    />
                                                }
                                                {type == TYPE_DES && special_type == 1 && // html + image
                                                    <TextEditorShopeeNoFormik
                                                        value={suggestedValue}//_suggests[k]?.description_extend
                                                        toolbar={{ options: [] }}
                                                        disabled
                                                        toolbarClassName="d-none"
                                                        cols={['', 'col-12']}
                                                        editorClassName='border-none p-0 max-h-200px max-w-275px'
                                                    />
                                                }
                                                {type == TYPE_TITLE &&
                                                    <Form.Control
                                                        as="textarea"
                                                        placeholder=''
                                                        value={suggestedValue}//_suggests[k]?.title_generated?.[0]
                                                        style={{ background: "#fff", height: 100 }}
                                                        disabled />
                                                }
                                            </>
                                    }
                                </div>
                            }
                        }
                    ]}
                    data={products || []}
                    tableLayout="auto"
                    scroll={{ y: 350, offsetHeader: 45 }}
                    sticky={{ offsetHeader: 0 }}
                />
            </Modal.Body>
            <Modal.Footer >
                <button
                    className="btn border-primary ml-3 text-primary"
                    disabled={processing.current || pSelected.length == 0}
                    onClick={(e) => {
                        e.preventDefault()
                        let _l = {}
                        const _pSelected = pSelected.filter(p => {
                            const pid = p?.raw?.id;
                            const kw = keywords[pid]
                            _l[pid] = !!kw
                            return !!kw
                        })
                        setLoadings(_l)
                        onSuggest(_pSelected, keywords)
                    }}
                >
                    <AISuggestionIcon />
                    {formatMessage({ defaultMessage: "Gợi ý lại" })}
                </button>
                <button
                    className="btn btn-primary ml-3"
                    onClick={(e) => {
                        setShowConfirm(true)
                    }}
                    disabled={processing.current || pSelected.length == 0}
                >
                    {formatMessage({ defaultMessage: "Áp dụng" })}
                </button>
            </Modal.Footer>
        </Modal>
        <Modal
            show={confirm}
            onHide={() => { setShowConfirm(false); }}
            aria-labelledby="example-modal-sizes-title-lg" size="lg"
            style={{ borderRadius: "10px" }}
            centered
        >
            <Modal.Body className="pb-0" style={{ textAlign: "center", fontSize: 16 }}>
                {formatMessage({ defaultMessage: "{Label} sản phẩm được chọn sẽ được thay thế bằng {label} gợi ý. Quy trình này không thể hoàn tác. Bạn có chắc chắn muốn áp dụng không" },
                    { Label: type == TYPE_DES ? 'Mô tả' : "Tên", label: type == TYPE_DES ? "mô tả" : ' tên' })}
            </Modal.Body>
            <Modal.Footer style={{ justifyContent: "center", border: "none" }}>
                <button
                    type="button"
                    className="btn btn-light btn-elevate mr-3"
                    onClick={(e) => {
                        setShowConfirm(false)
                    }}
                >
                    {formatMessage({ defaultMessage: "Quay lại" })}
                </button>
                <button
                    className="btn btn-primary ml-3"
                    onClick={(e) => {
                        const v = {};
                        pSelected.forEach(p => {
                            const id = p?.raw?.id
                            const suggestedValue = suggests[id]
                            if (type == TYPE_TITLE) {
                                v[id] = suggestedValue// _suggests[id]?.title_generated
                            }
                            else if (type == TYPE_DES) {
                                const isShopee = p?.channel?.connector_channel_code == 'shopee'
                                const isTiktok = p?.channel?.connector_channel_code == 'tiktok';
                                const isLazada = p?.channel?.connector_channel_code == 'lazada';
                                const isTiki = p?.channel?.connector_channel_code == 'tiki';
                                const isUpbase = p?.channel?.connector_channel_code == 'upbase';
                                const isHaravan = p?.channel?.connector_channel_code == 'haravan';
                                const special_type = p?.channel?.special_type;

                                if (isShopee) {
                                    if (special_type != 1) {
                                        v[id] = suggestedValue || p?.raw?.description// _suggests[id]?.description_generated || p?.raw?.description
                                    } else {
                                        v[id] = suggestedValue // _suggests[id]?.description_extend// || p?.raw?.description_extend, p?.raw?.description)
                                    }
                                }
                                if (isTiki || isTiktok || isLazada || isUpbase || isHaravan) {
                                    v[id] = suggestedValue || p?.raw?.description_html
                                }
                            }
                        })
                        setShowConfirm(false)
                        setShow(false)
                        setValue(v)
                    }}
                    disabled={processing.current || pSelected.length == 0}
                >
                    {formatMessage({ defaultMessage: "Đồng ý" })}
                </button>
            </Modal.Footer>
        </Modal>
    </>

}

export { AISuggestionMulti };
