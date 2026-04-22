import { useMutation } from "@apollo/client";
import Table from 'rc-table';
import { useEffect, useRef, useState } from "react";
import Form from 'react-bootstrap/Form';
import Modal from "react-bootstrap/Modal";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { useIntl } from "react-intl";
import Select from "react-select";
import { Checkbox } from "../_metronic/_partials/controls";
import mutate_scAIAnalyzeSeoScore from "../graphql/mutate_scAIAnalyzeSeoScore";
import mutate_scAIGenerate from "../graphql/mutate_scAIGenerate";
import { AICircleProgress, AISuggestionIcon, RefButton } from "./AISuggestion";
import CancelButton from "./CancelButton";
import InfoProduct from "./InfoProduct";
import { TYPE_DES, TYPE_TITLE, getCategoryName, id_key, getContent } from "../utils/functionAI";
const NUM_OF_RQ = 10
/**
 ** type: name / description
 ** values: được gắn theo index của product trong danh sách
 ** Vì chia tab nên phải tách tành cpn này, chú ý không thay đổi logic so với cpn trên để dễ sửa */
const AISuggestionMulti2 = ({ type = TYPE_TITLE, products, setValue, values, key_value = [''] }) => {
    const { formatMessage } = useIntl();
    const [show, setShow] = useState(false)
    const [keywords, setKeywords] = useState({})
    const [pSelected, setPSelected] = useState([])
    const [loadings, setLoadings] = useState({})
    const [loadingChecks, setLoadingChecks] = useState({})
    const [checks, setChecks] = useState({})
    const [suggests, setSuggests] = useState({})
    const [confirm, setShowConfirm] = useState(false)
    const [stamp, setStamp] = useState(0) // cái này dể giúp re-render lại khi update processing thôi
    const processing = useRef(false)
    const checking = useRef(false)
    const refProducts = useRef([])
    const queue = useRef([])
    const queueCheck = useRef([])

    const [status, setStatus] = useState(-1)
    const options = [
        {
            value: 1,
            label: formatMessage({ defaultMessage: "Đã tối ưu" })
        },
        {
            value: 0,
            label: formatMessage({ defaultMessage: "Cần cải thiện" })
        }

    ]
    useEffect(() => {
        // products, values, key_value là các giá trị không thay đổi khi mà show = true nên chỗ này tạm coi không có vđề gì, chỉ đi vào case true 1 lần duy nhất khi mở popup
        if (!!show) {
            let _kw = {};
            let _l = {};
            const _pSelected = (products || []).filter((p) => {
                const pid = p?.raw?.id;
                const __kw = key_value.map(k => getContent(values[k + "_" + p?.index]).trim()).filter(_ => _).join(", ") // vì phần description có dạng html nên phát sinh case không có nội dung mà chỉ có thẻ <p></p>
                _kw[pid] = __kw
                _l[pid] = !!__kw
                return !!__kw // chỉ chọn những cái có kw thôi
            })
            setPSelected(_pSelected) // default tích all những sp có keyword
            refProducts.current = [...products] // trường hợp tắt popup và xoá bớt sp rồi mở lại
            setKeywords(_kw)
            if (processing.current == false) { // block khi đang xử lý mà tắt popup xong mở lại
                setLoadings(_l) // loading all vì rq all, và chỉ loading khi xử lý
                onSuggest(_pSelected, _kw) // rq all
            }
            if (checking.current == false) { // block khi đang xử lý mà tắt popup xong mở lại
                setLoadingChecks(_l) // loading all vì rq all, và chỉ loading khi xử lý
                onCheck(_pSelected, _kw) // rq all
            }
        }
    }, [show, products, values, key_value])

    const [getAIGenerate] = useMutation(mutate_scAIGenerate, {
        fetchPolicy: "network-only",
    });
    const [getAIAnalyzeSeoScore] = useMutation(mutate_scAIAnalyzeSeoScore, { fetchPolicy: "no-cache" });

    const onCheck = (_products, _keywords) => {
        checking.current = true
        queueCheck.current = [..._products];

        for (let i = 0; i < NUM_OF_RQ; i++) {
            checkWithLimit(_keywords) // tạo ra 5 thread chạy 'song song', mỗi thread gọi lần lượt api generate
        }
    }

    async function checkWithLimit(_keywords) {
        if (!!queueCheck.current.length) {
            let _product = queueCheck.current.shift();
            while (true) {
                const _id = _product.raw.id;
                if (refProducts.current.find(p => p?.raw?.id == _id)) break; // nếu sp này còn trong ds sp cần sửa
                else {
                    // nếu đã bị xoá thì duyệt đến sp tiếp theo
                    _product = queueCheck.current.shift();
                    if (!_product) {
                        // nếu không còn sp trong queue thì kết thúc thread này
                        setLoadingChecks(prev => ({ ...prev, [_id]: false })) // làm như này để toàn bộ các key bị loading sẽ được gán về trạng thái false để còn biết là đã xử lý xong hết chưa
                        return;
                    }
                    else {
                        setLoadingChecks(prev => ({ ...prev, [_id]: false }))
                    }
                }
            }
            // đầu ra ở đây luôn có _product
            let category = getCategoryName(_product);
            const id = _product.raw.id
            getAIAnalyzeSeoScore({
                variables: {
                    type,
                    input_data: [{
                        category,
                        id_key,
                        info: '',
                        keywords: _keywords[id]
                    }]
                }
            }).then(({ data }) => {
                const _score = (data?.scAIAnalyzeSeoScore?.list_success || [])?.find(_ => _?.id_key == id_key)?.score || ""; // string like "5/12"
                const scores = _score.split("/");
                let status = 0;
                if (scores.length == 2 && scores[1] == scores[0]) status = 1
                setChecks(prev => ({ ...prev, [id]: status }))
                checkWithLimit(_keywords)
            }).finally(() => {
                setLoadingChecks(prev => ({ ...prev, [id]: false }))
            });
        }
    }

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
            getAIGenerate({
                variables: {
                    type,
                    input_data: [{
                        category,
                        id_key,
                        info: '',
                        keywords: _keywords[id]
                    }]
                }
            }).then(({ data }) => {
                const r = data?.scAIGenerate?.list_success || []
                const s = r.shift()
                if (!!s?.info_generated) {
                    setSuggests(prev => ({ ...prev, [id]: s?.info_generated }))
                }
                processWithLimit(_keywords)
            }).finally(() => {
                setLoadings(prev => ({ ...prev, [id]: false }))
            });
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

    useEffect(() => {
        if (!!checking.current && !!Object.values(loadingChecks).length) {
            checking.current = Object.values(loadingChecks).reduce((v, i) => {
                return v || i
            }, false)
            setStamp(Date.now())
        }
    }, [loadingChecks])

    const __products = (products || [])?.filter(p => {
        if (status == -1) return true;
        return !!checks[p?.raw?.id] == status
    })
    const isSelectAll = pSelected.length == __products.length && pSelected.length > 0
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
                <div className="col-4 d-flex align-items-center mt-4 pl-0" style={{ zIndex: 94 }}>
                    <span style={{ width: 110, flex: "none" }}>{formatMessage({ defaultMessage: 'Chất lượng SEO:' })}</span>
                    <Select
                        value={options.find(_ => _.value == status)}
                        options={options}
                        className='w-100'
                        placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                        isClearable
                        onChange={value => {
                            setStatus(value?.value || -1)
                            setPSelected([])
                        }}
                        formatOptionLabel={(option, labelMeta) => {
                            const check = !!option.value
                            return <div
                                className="px-4 py-1"
                                style={{ borderRadius: 32, background: check ? "#41E43233" : "#FFCC004D", border: `1px solid ${check ? "#41E432" : "#FFCC00"}`, fontSize: 13, width: 'fit-content' }}>
                                {option.label}
                            </div>
                        }}
                    />
                </div>
                <label className="col-form-label d-flex align-items-center" style={{ fontSize: 13 }}>
                    {formatMessage({ defaultMessage: 'Đã chọn:' })}&nbsp;
                    <strong>{pSelected.length}/{__products?.length}</strong>
                </label>
                <Table
                    className="upbase-table"
                    emptyText={formatMessage({ defaultMessage: "Không có sản phẩm" })}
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
                                                setPSelected(__products)
                                            }
                                        }}
                                    />
                                </div>
                                <span>{formatMessage({ defaultMessage: 'Thông tin sản phẩm' })}</span>
                            </div>,
                            dataIndex: 'info',
                            key: 'info',
                            align: 'left',
                            width: '25%',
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
                            width: '30%',
                            render: (_item, record) => {
                                const k = record.raw.id;
                                return <div>
                                    {type == TYPE_DES ?
                                        <Form.Control as="textarea" placeholder="" value={keywords[k]} style={{ height: '200px', background: "#fff" }}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setKeywords(prev => ({ ...prev, [k]: val }))
                                            }} />
                                        :
                                        <Form.Control as="input" placeholder="" value={keywords[k]}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setKeywords(prev => ({ ...prev, [k]: val }))
                                            }} />
                                    }
                                </div>
                            }
                        },
                        {
                            title: formatMessage({ defaultMessage: 'Chất lượng SEO' }),
                            dataIndex: 'check',
                            key: 'check',
                            align: 'left',
                            width: '15%',
                            render: (_item, record) => {
                                const k = record.raw.id;
                                const check = !!checks[k];
                                const _loading = loadingChecks[k]
                                if (_loading) return <AICircleProgress />
                                return <div
                                    className="px-4 py-1"
                                    style={{ borderRadius: 32, background: check ? "#41E43233" : "#FFCC004D", border: `1px solid ${check ? "#41E432" : "#FFCC00"}`, fontSize: 13, width: 'fit-content' }}>
                                    {check ? formatMessage({ defaultMessage: "Đã tối ưu" }) : formatMessage({ defaultMessage: "Cần cải thiện" })}
                                </div>
                            }
                        },
                        {
                            title: <span className="text-primary">{formatMessage({ defaultMessage: 'Gợi ý' })}</span>,
                            dataIndex: 'suggest',
                            key: 'suggest',
                            align: 'left',
                            width: '30%',
                            render: (_item, record) => {
                                const k = record.raw.id;
                                const disabled = !keywords[k] && !loadings[k]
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
                                                    const category = getCategoryName(record)
                                                    getAIGenerate({
                                                        variables: {
                                                            type,
                                                            input_data: [{
                                                                category,
                                                                id_key,
                                                                info: '',
                                                                keywords: keywords[k]
                                                            }]
                                                        }
                                                    }).then(({ data }) => {
                                                        const r = data?.scAIGenerate?.list_success || []
                                                        const s = r.shift()
                                                        if (!!s?.info_generated) {
                                                            setSuggests(prev => ({ ...prev, [k]: s?.info_generated }))
                                                        }
                                                    }).finally(() => {
                                                        setLoadings(prev => ({ ...prev, [k]: false }))
                                                    })
                                                }
                                            }}>
                                            {!!loadings[k] ? <AICircleProgress /> : <AISuggestionIcon />}
                                        </div>
                                    </OverlayTrigger>
                                    {
                                        type == TYPE_DES ?
                                            <Form.Control as="textarea" placeholder="" value={suggests[k]} style={{ height: '200px', background: "#fff", padding: 0 }} disabled /> :
                                            <Form.Control as="input" placeholder="" value={suggests[k]} disabled style={{ background: "#fff", height: 50 }} />
                                    }
                                </div>
                            }
                        }
                    ]}
                    data={__products}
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
                            v[id] = suggests[id]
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

export { AISuggestionMulti2 };
