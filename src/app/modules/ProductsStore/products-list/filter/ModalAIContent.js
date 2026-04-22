import { useLazyQuery, useMutation } from '@apollo/client';
import React, { useEffect, useMemo, useRef, useState } from 'react'
import Modal from 'react-bootstrap/Modal';
import { useIntl } from 'react-intl';
import query_scSaleChannelCategoriesByIds from '../../../../../graphql/query_scSaleChannelCategoriesByIds';
import InfoProduct from '../../../../../components/InfoProduct';
import { AICircleProgress, AISuggestionIcon } from '../../../../../components/AISuggestion';
import { Form, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { TextEditorShopeeNoFormik } from '../../../../../_metronic/_partials/controls/forms/TextEditorShopeeNoFormik';
import { TextEditorNoFormik } from '../../../../../_metronic/_partials/controls/forms/TextEditorNoFormik';
import mutate_scAIGenerate from '../../../../../graphql/mutate_scAIGenerate';
import CancelButton from '../../../../../components/CancelButton';
import mutate_scUpdateMultiProductInfo from '../../../../../graphql/mutate_scUpdateMultiProductInfo';
import { DESCRIPTION, DESCRIPTION_EXTEND, DESCRIPTION_HTML } from '../../constant';
import { useToasts } from 'react-toast-notifications';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import {
    reverseDescriptionExtend, TYPE_DES, TYPE_TITLE,
    getCategoryName, handleDescriptionExtend, id_key,
    getDescriptionComponent, getAssetUrl,
    getKeyWord,
    getContent
} from '../../../../../utils/functionAI';

const NUM_OF_RQ = 10
const ModalAIContent = ({ show, onHide, ids, dataStore, refetchQueries, is_sync }) => {
    const { formatMessage } = useIntl();
    const OPTIONS_CHECK = [{
        value: 'title',
        name: formatMessage({ defaultMessage: "Tên sản phẩm" })
    },
    {
        value: 'description',
        name: formatMessage({ defaultMessage: "Mô tả sản phẩm" })
    }]
    const [step, setStep] = useState(1);
    const [select, setSelect] = useState(OPTIONS_CHECK[0])
    const [products, setProducts] = useState([])
    const [keywords, setKeywords] = useState({})
    const [isProcess, setProcess] = useState(false)
    const [loadings, setLoadings] = useState({})
    const [suggests, setSuggests] = useState({})
    const [snapshotDescriptionSuggests, setSnapshotDescriptionSuggested] = useState({}) // y hệt suggests vì mô tả thường cần truyền init value nên phải thêm cái này chứ không thể truyền cùng giá trị từ suggest được, vì nó không được phép thay đổi
    const [editedSuggests, setEditedSuggests] = useState({}) // đánh dấu những giá trị sau khi được gợi ý bị thay đổi
    const mapKeywordWithSuggest = useRef({}) // lưu maping giữa keyword và suggest để check xem gọi api tiếp hay không, bị clear khi switch sang step 3, vì title đang trả về mảng 3 kq, còn mô tả thì chỉ trả về 1, nên trong này lưu value là ds các kết quả, khi bấm gợi ý thì lấy kq trong này ra để hiện luôn, nếu trong này trống thì mới gọi api
    const [pSelected, setPSelected] = useState([])
    const isSelectAll = pSelected.length == products.length && pSelected.length > 0
    const processing = useRef(false)
    const queue = useRef([])
    const [getCategories, { loading: loadingCategory }] = useLazyQuery(query_scSaleChannelCategoriesByIds)
    const [updateMultiProductInfo, { loading: loadingUpdate }] = useMutation(mutate_scUpdateMultiProductInfo, { refetchQueries, awaitRefetchQueries: true });
    const { addToast } = useToasts();
    const [descriptions, setDescriptions] = useState({})

    const onClose = () => {
        onHide();
        setStep(1);
        setSelect(null)
    }
    const [getAIGenerate] = useMutation(mutate_scAIGenerate, {
        fetchPolicy: "network-only",
    });

    const handleProductsData = async (__products, dataStore) => {
        let _products = [];

        const category_ids = (__products || []).map(p => p?.sc_category_id).filter(Boolean)
        const { data: __categories } = await getCategories({
            variables: {
                category_ids
            }
        });

        const map_category = {};
        (__categories?.scSaleChannelCategoriesByIds || []).forEach(c => { map_category[c?.id] = [c] });

        (__products || []).forEach((product, index) => {
            const store = dataStore?.sc_stores?.find(s => s?.id == product?.store_id);
            let assetUrl = getAssetUrl(product);
            const _channel = dataStore?.op_connector_channels?.find(c => c?.code == store?.connector_channel_code);

            const special_type = product?.special_type || store?.special_type || 0;
            _products.push({
                raw: product,
                category: null,
                assetUrl,
                productFiles: [{ source: assetUrl }],
                category: map_category[product?.sc_category_id] || [],
                index,
                channel: {
                    label: store?.name,
                    logo: _channel?.logo_asset_url,
                    apply_ai: store?.apply_ai
                },
                _special_type: special_type
            })
        });
        let _description = {};
        let _keywords = {}
        _products.forEach(p => {
            const pid = p?.raw?.id;
            _keywords[pid] = getKeyWord(p?.raw, type)
            if (type == TYPE_DES) {
                const special_type = p?._special_type
                const connector_channel_code = p?.raw?.connector_channel_code;
                let description = getDescriptionComponent(connector_channel_code, p?.raw, special_type)
                _description[pid] = description
            }
        })
        setDescriptions(_description)
        setKeywords(_keywords)
        setProducts(_products)
        setPSelected(_products)
    }

    useEffect(() => {
        if (step == 3) {
            handleProductsData(ids, dataStore)
        }
    }, [step, dataStore])

    const type = useMemo(() => { return select?.value }, [select])

    /** api này sẽ thực hiện cực lâu nên sẽ chia ra làm nhiều lần gọi mỗi lần gọi 5 rq, mỗi rq chỉ lấy data cho 1 đơn vị */
    const onSuggest = () => {
        setProcess(true)
        let _l = {}
        let _edited = {}
        // let _keywords = {}
        pSelected.forEach(p => {
            const pid = p?.raw?.id;
            _l[pid] = true
            _edited[pid] = false
            // _keywords[pid] = [getKeyWord(p?.raw, type)].filter(Boolean).join(", ")
        })
        setLoadings(_l)
        setEditedSuggests(prev => ({ ...prev, ..._edited }))
        // setKeywords(_keywords)
        processing.current = true
        queue.current = [...pSelected];

        for (let i = 0; i < NUM_OF_RQ; i++) {
            processWithLimit(keywords) // tạo ra 5 thread chạy 'song song', mỗi thread gọi lần lượt api generate
        }
    }

    /** gọi theo kiểu đệ quy, để giả lập 5 luồng call api tuần tự chạy đồng thời đồng thời tuần */
    async function processWithLimit(_keywords) {
        if (!!queue.current.length) {
            let _product = queue.current.shift();
            while (true) {
                const _id = _product.raw.id;
                if (products.find(p => p?.raw?.id == _id)) break; // nếu sp này còn trong ds sp cần sửa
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
            const id = _product.raw.id // luôn có giả trị?
            const _special_type = _product?._special_type;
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
                            sc_product_id: _product?.raw?.id,
                            store_id: _product?.raw?.store_id
                        }]
                    }
                }).then(({ data }) => {
                    const _ = data?.scAIGenerate?.list_success?.find(_ => _?.id_key == id_key)
                    let result = getResult(_, type, _special_type);
                    updateMapKeywordWithResult(_, type, _special_type, _key)
                    setSuggests(prev => ({ ...prev, [id]: result }))
                    setSnapshotDescriptionSuggested(prev => ({ ...prev, [id]: result }))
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

    const loading = loadingCategory || !!Object.values(loadings).filter(l => Boolean(l)).length || loadingUpdate;

    const onSubmit = async (is_sync = 0) => {
        const variables = {
            is_sync,
            products: pSelected.map((p) => {
                const product_id = p.raw.id;
                const isShopee = p?.raw?.connector_channel_code == 'shopee';
                const isTiktok = p?.raw?.connector_channel_code == 'tiktok';
                const isLazada = p?.raw?.connector_channel_code == 'lazada';
                const isTiki = p?.raw?.connector_channel_code == 'tiki';
                const isUpbase = p?.raw?.connector_channel_code == 'upbase';
                const isHaravan = p?.raw?.connector_channel_code == 'haravan';
                let item = {
                    product_id,
                    update_seo_result: type
                }
                const suggestValue = suggests[product_id]
                if (type == TYPE_TITLE) {
                    const product_name = suggestValue || p?.raw?.name; // case không generate được tên thì lấy tên cũ
                    // const product_name = _suggests[product_id]?.title_generated?.[0] || p?.raw?.name; // case không generate được tên thì lấy tên cũ
                    item = { ...item, product_name }
                }
                else if (type == TYPE_DES) {
                    const special_type = p?._special_type
                    if (isShopee) {
                        if (special_type != 1) {
                            item[DESCRIPTION] = suggestValue || p?.raw?.description
                        } else {
                            item[DESCRIPTION_EXTEND] = reverseDescriptionExtend(p?.raw?.connector_channel_code, suggestValue, p?.raw?.description) // chú ý chỗ này
                        }
                    }
                    if (isTiki || isTiktok || isLazada || isUpbase || isHaravan) {
                        item[DESCRIPTION_HTML] = suggestValue || p?.raw?.description_html
                    }
                }
                return item
            })
        }
        updateMultiProductInfo({
            variables
        }).then(({ data }) => {
            if (!!data?.scUpdateMultiProductInfo?.success) {
                addToast(data?.scUpdateMultiProductInfo?.message || formatMessage({ defaultMessage: "Cập nhật thông tin thành công" }), { appearance: 'success' })
                onHide();
            }
            else {
                addToast(data?.scUpdateMultiProductInfo?.message || formatMessage({ defaultMessage: "Cập nhật thông tin không thành công thành công" }), { appearance: 'error' })
            }
        }).catch((e) => {
            addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: 'error' })
            console.log(e);
        })
    }

    const disableCheckbox = step == 3 && !isProcess

    return (
        <Modal
            centered size="lg" show={!!show} onHide={() => { onHide }}
            dialogClassName={step < 3 ? "w-600px" : (isProcess ? "w-1300px max-w-1300px" : "w-1000px max-w-1000px")}
        >
            <Modal.Header>
                <Modal.Title className="d-flex align-items-center justify-content-between w-100">
                    <div className="d-flex align-items-center">
                        {formatMessage({ defaultMessage: "AI tối ưu nội dung" })} &nbsp; {loading && <AICircleProgress />}
                    </div>
                    <CancelButton onClick={() => { onHide() }} />
                </Modal.Title>
            </Modal.Header>
            <Modal.Body >
                {step == 1 && <span style={{ fontSize: "16px", textAlign: 'left' }}>
                    {formatMessage({ defaultMessage: "Tính năng AI là công cụ mãnh mẽ nhưng" })} &nbsp;
                    <strong>{formatMessage({ defaultMessage: "cần nhiều tài nguyên hệ thống." })}</strong>&nbsp;
                    {formatMessage({ defaultMessage: "Hãy chỉ" })}&nbsp;
                    <strong>{formatMessage({ defaultMessage: "sử dụng khi thực sự cần thiết" })}</strong>&nbsp;
                    {formatMessage({ defaultMessage: "để đảm bảo hiệu suất ổn định" })}
                </span>}
                {step == 2 && <div
                    className="radio-list"
                >
                    {OPTIONS_CHECK?.map(_option => (
                        <label
                            key={`option-origin-image-${_option.value}`}
                            className="radio"
                        >
                            <input
                                type="radio"
                                value={_option.value}
                                checked={select?.value == _option.value}
                                onChange={(e) => {
                                    if (e.target.checked) {
                                        setSelect(_option)
                                    }
                                    else setSelect(null)
                                }}
                            />
                            <span></span>
                            <p className="mb-0">{_option.name}</p>
                        </label>
                    ))}
                </div>}
                {step == 3 && <div>
                    <label className="col-form-label d-flex align-items-center pt-0 text-primary" style={{ fontSize: 13 }}>
                        {formatMessage({ defaultMessage: 'Đã chọn: {num} sản phẩm' }, { num: pSelected.length })}&nbsp;
                    </label>
                    <div style={{ display: "grid", gridTemplateColumns: isProcess ? "24fr 24fr 24fr 28fr" : "30fr 35fr 35fr" }}>
                        <div className='pb-8 pt-4 fs-14 font-weight-bolder d-flex'>
                            <div className="mr-2">
                                <Checkbox
                                    size="checkbox-md"
                                    inputProps={{
                                        'aria-label': 'checkbox',
                                    }}
                                    disabled={disableCheckbox}
                                    isSelected={isSelectAll}
                                    onChange={e => {
                                        if (!disableCheckbox) {
                                            if (isSelectAll) {
                                                setPSelected([])
                                            } else {
                                                setPSelected(products)
                                            }
                                        }
                                    }}
                                />
                            </div>
                            {formatMessage({ defaultMessage: "Thông tin sản phẩm" })}
                        </div>
                        <div className='px-4 pb-8 pt-4 fs-14 font-weight-bolder'>{type == TYPE_DES ? formatMessage({ defaultMessage: "Mô tả sản phẩm" }) : formatMessage({ defaultMessage: "Tên sản phẩm" })}</div>
                        <div className='pb-8 pt-4 fs-14 font-weight-bolder'>{formatMessage({ defaultMessage: "Từ gợi ý" })}</div>
                        {isProcess && <div className='pb-8 pt-4 fs-14 font-weight-bolder'>{formatMessage({ defaultMessage: "Kết quả gợi ý" })}</div>}
                        {products.map((record, idx) => {
                            const k = record.raw.id;
                            const special_type = record?._special_type
                            const connector_channel_code = record?.raw?.connector_channel_code;
                            let description = getDescriptionComponent(connector_channel_code, record?.raw, special_type)
                            const resultSuggest = suggests[k];
                            return <>
                                <div className="d-flex w-100 py-4" key={k + "" + idx} style={{ borderTop: "1px solid #d3d3d3" }}>
                                    <div>
                                        <Checkbox
                                            size='checkbox-md'
                                            className="mr-2"
                                            disabled={disableCheckbox}
                                            inputProps={{
                                                'aria-label': 'checkbox',
                                            }}
                                            isSelected={pSelected.some(_p => _p?.raw?.id == record?.raw?.id)}
                                            onChange={e => {
                                                if (!disableCheckbox) {
                                                    if (pSelected.some((_p) => _p?.raw?.id == record?.raw?.id)) {
                                                        setPSelected(prev => prev.filter((_p) => _p?.raw?.id != record?.raw?.id));
                                                    } else {
                                                        setPSelected(prev => prev.concat([record]));
                                                    }
                                                }
                                            }}
                                        />
                                    </div>
                                    <img src={record?.productFiles[0]?.source} style={{ width: 80, height: 80, cursor: 'pointer' }} />
                                    <div className='w-100 ml-2'>
                                        <InfoProduct
                                            short={true}
                                            sku={record?.raw?.sku}
                                            productOrder={true}
                                            name={record?.raw?.name}
                                        />
                                        <div className="d-flex align-items-center">
                                            <img src={record?.channel?.logo || ''} style={{ width: 15, height: 15 }} />
                                            <span className="pl-2">{record?.channel?.label || ''}</span>
                                        </div>
                                    </div>
                                </div>
                                <div key={k + "-" + idx} className='px-4 py-4' style={{ borderTop: "1px solid #d3d3d3" }}>
                                    {type == TYPE_DES && special_type != 1 && // html
                                        <TextEditorNoFormik
                                            value={description}
                                            initValue={description}
                                            toolbar={{ options: [] }}
                                            disabled
                                            toolbarClassName="d-none"
                                            cols={['', 'col-12']}
                                            editorClassName='border-none p-0 max-h-200px max-w-300px'
                                        />
                                    }
                                    {type == TYPE_DES && special_type == 1 && // html + image
                                        <TextEditorShopeeNoFormik
                                            value={description}
                                            toolbar={{ options: [] }}
                                            disabled
                                            toolbarClassName="d-none"
                                            cols={['', 'col-12']}
                                            editorClassName='border-none p-0 max-h-200px max-w-300px'
                                        />
                                    }

                                    {type == TYPE_TITLE &&
                                        <div>{record?.raw?.name}</div>
                                    }
                                </div>
                                <div key={k + "--" + idx} className=' py-4' style={{ borderTop: "1px solid #d3d3d3" }}>
                                    {type == TYPE_DES && special_type != 1 && // html
                                        <TextEditorNoFormik
                                            value={descriptions[k]}
                                            initValue={description}
                                            toolbar={{ options: [] }}
                                            toolbarClassName="d-none"
                                            cols={['', 'col-12']}
                                            editorClassName='border-none p-0 max-h-200px max-w-275px'
                                            setValue={(v) => {
                                                const val = getContent(v, special_type)
                                                setDescriptions(prev => ({ ...prev, [k]: v }))
                                                setKeywords(prev => ({ ...prev, [k]: val }))
                                            }}
                                        />
                                    }
                                    {type == TYPE_DES && special_type == 1 && // html + image
                                        <TextEditorShopeeNoFormik
                                            value={descriptions[k]}
                                            toolbar={{ options: [] }}
                                            toolbarClassName="d-none"
                                            cols={['', 'col-12']}
                                            editorClassName='border-none p-0 max-h-200px max-w-275px'
                                            setValue={(v) => {
                                                const val = getContent(v, special_type)
                                                setDescriptions(prev => ({ ...prev, [k]: v }))
                                                setKeywords(prev => ({ ...prev, [k]: val }))
                                            }}
                                        />
                                    }
                                    {type == TYPE_TITLE &&
                                        <Form.Control
                                            as="textarea"
                                            placeholder={type == TYPE_DES ? formatMessage({ defaultMessage: "Từ khóa sản phẩm như Tính năng/Công năng, Mẫu mã, Kích thước, Màu sắc, Khối lượng, Công suất, Dung tích,..." }) : formatMessage({ defaultMessage: "Nhập từ gợi ý" })}
                                            value={keywords[k]}
                                            style={{ height: type == TYPE_DES ? '200px' : "100px", background: "#fff" }}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setKeywords(prev => ({ ...prev, [k]: val }))
                                            }} />
                                    }
                                </div>
                                {isProcess &&
                                    <div key={k + "---" + idx} className='px-4 py-4 d-flex align-items-center' style={{ borderTop: "1px solid #d3d3d3" }}>
                                        <OverlayTrigger
                                            overlay={
                                                <Tooltip>
                                                    {type == TYPE_TITLE ? formatMessage({ defaultMessage: "Tạo gợi ý tên sản phẩm" }) : formatMessage({ defaultMessage: "Tạo gợi ý mô tả sản phẩm" })}
                                                </Tooltip>
                                            }
                                        >
                                            <div className="d-flex align-items-center mr-2 justify-content-center cursor-pointer"
                                                style={{ width: 44, height: 44, background: loadings[k] ? "#ebedf3" : "#FE56291A", borderRadius: 4, flex: "none" }}
                                                onClick={() => {
                                                    if (!loadings[k]) {
                                                        setLoadings(prev => ({ ...prev, [k]: true }))
                                                        setEditedSuggests(prev => ({ ...prev, [k]: false }))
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
                                                                        // keywords: [getKeyWord(record?.raw, type), keywords[k] || ''].filter(Boolean).join(", "),
                                                                        keywords: keywords[k] || '',
                                                                        sc_product_id: record?.raw?.id,
                                                                        store_id: record?.raw?.store_id
                                                                    }]
                                                                }
                                                            }).then(({ data }) => {
                                                                const _ = data?.scAIGenerate?.list_success?.find(_ => _?.id_key == id_key)
                                                                const result = getResult(_, type, special_type)
                                                                updateMapKeywordWithResult(_, type, special_type, _key)
                                                                setSuggests(prev => ({ ...prev, [k]: result }))
                                                            }).finally(() => {
                                                                setLoadings(prev => ({ ...prev, [k]: false }))
                                                            })
                                                        }
                                                    }
                                                }}>
                                                <AISuggestionIcon />
                                            </div>
                                        </OverlayTrigger>
                                        <div className='w-100'>{loadings[k] ?
                                            <div className='d-flex align-items-center justify-content-center w-100'>
                                                <AICircleProgress /> &nbsp;{formatMessage({ defaultMessage: "Đang gợi ý nội dung..." })}
                                            </div> :
                                            <>
                                                {type == TYPE_DES && special_type != 1 && // html
                                                    <TextEditorNoFormik
                                                        value={resultSuggest}
                                                        initValue={snapshotDescriptionSuggests[k]}
                                                        // toolbar={{ options: [] }}
                                                        // toolbarClassName="d-none"
                                                        onErrorUpload={(e) => { addToast(e) }}
                                                        cols={['', 'col-12']}
                                                        editorClassName='border-none p-0 max-h-200px max-w-275px'
                                                        setValue={(v, edited) => {
                                                            // _resultSuggest.description_generated = v
                                                            // _setSuggests(prev => ({ ...prev, [k]: _resultSuggest }))
                                                            console.log("111");
                                                            setSuggests(prev => ({ ...prev, [k]: v }))
                                                            if (!!edited)
                                                                setEditedSuggests(prev => ({ ...prev, [k]: true }))
                                                        }}
                                                    />
                                                }
                                                {type == TYPE_DES && special_type == 1 && // html + image
                                                    <TextEditorShopeeNoFormik
                                                        value={resultSuggest}
                                                        // toolbar={{ options: [] }}
                                                        // toolbarClassName="d-none"
                                                        cols={['', 'col-12']}
                                                        onErrorUpload={(e) => { addToast(e) }}
                                                        editorClassName='border-none p-0 max-h-200px max-w-275px'
                                                        setValue={(v) => {
                                                            // _resultSuggest.description_extend = v
                                                            // _setSuggests(prev => ({ ...prev, [k]: _resultSuggest }))
                                                            setSuggests(prev => ({ ...prev, [k]: v }))
                                                            setEditedSuggests(prev => ({ ...prev, [k]: true }))
                                                        }}
                                                    />
                                                }
                                                {type == TYPE_TITLE &&
                                                    <Form.Control
                                                        as="textarea"
                                                        placeholder=''
                                                        value={resultSuggest}
                                                        style={{ background: "#fff", height: 100 }}
                                                        onChange={(e) => {
                                                            // if (e.target?.value) {
                                                            // _resultSuggest.title_generated[0] = e.target.value
                                                            // _setSuggests(prev => ({ ...prev, [k]: _resultSuggest }))
                                                            const val = e.target?.value
                                                            setSuggests(prev => ({ ...prev, [k]: val }))
                                                            setEditedSuggests(prev => ({ ...prev, [k]: true }))
                                                            // }
                                                        }} />
                                                }
                                                {!!editedSuggests[k] && <p className='text-mute py-2' style={{ textAlign: "right", fontSize: 12, fontStyle: "italic" }}>{formatMessage({ defaultMessage: "Đã chỉnh sửa" })}</p>}
                                            </>
                                        }
                                        </div>
                                    </div>}
                            </>
                        })}
                    </div>
                </div>}
            </Modal.Body>
            <Modal.Footer style={{ justifyContent: "space-between", ...(step == 2 && { border: "none" }) }}>
                {step < 3 && <a style={{ textDecoration: "underline" }}>
                    {formatMessage({ defaultMessage: "Tìm hiểu cách viết tối ưu nội dung" })}
                </a>}
                {step == 1 && <div>
                    <button
                        className="btn btn-secondary ml-3"
                        style={{ width: "120px" }}
                        onClick={(e) => {
                            onClose()
                        }}
                    >
                        {formatMessage({ defaultMessage: "Huỷ" })}
                    </button>
                    <button
                        className="btn btn-primary ml-3"
                        style={{ width: "120px" }}
                        onClick={(e) => {
                            setStep(2);
                        }}
                    >
                        {formatMessage({ defaultMessage: "Tiếp tục" })}
                    </button>
                </div>}
                {step == 2 && <div>
                    <button
                        className="btn btn-secondary ml-3"
                        style={{ width: "120px" }}
                        onClick={(e) => {
                            onClose()
                        }}
                    >
                        {formatMessage({ defaultMessage: "Huỷ" })}
                    </button>
                    <button
                        className="btn btn-primary ml-3"
                        style={{ width: "172px" }}
                        disabled={!select}
                        onClick={(e) => {
                            if (!!select) {
                                setStep(3)
                                mapKeywordWithSuggest.current = {} // khi sang step 3 thì clear map này
                            }
                        }}
                    >
                        {formatMessage({ defaultMessage: "Gợi ý nội dung bằng AI" })}
                    </button>
                </div>}
                {step == 3 && !isProcess && <div style={{ marginLeft: "auto" }}>
                    <button
                        className="btn btn-secondary ml-3"
                        style={{ width: "120px", height: 42 }}
                        // disabled={loading}
                        onClick={(e) => {
                            // if (!loading) {
                            onClose();
                            // }
                        }}
                    >
                        {formatMessage({ defaultMessage: "Huỷ" })}
                    </button>
                    <button
                        className="btn btn-primary ml-3"
                        style={{ width: "160px", height: 42 }}
                        disabled={loading || !pSelected.length}
                        onClick={() => {
                            if (!loading) {
                                onSuggest()
                            }
                        }}
                    >
                        <AISuggestionIcon fill='#fff' />  {formatMessage({ defaultMessage: "Gợi ý" })}
                    </button>
                </div>}
                {step == 3 && !!isProcess && <div style={{ marginLeft: "auto" }}>
                    <button
                        className="btn btn-secondary ml-3"
                        style={{ width: "120px", height: 42 }}
                        // disabled={!loading}
                        onClick={(e) => {
                            // if (!loading) {
                            onClose();
                            // }
                        }}
                    >
                        {formatMessage({ defaultMessage: "Huỷ" })}
                    </button>
                    <button
                        className="btn border-primary text-primary ml-3"
                        style={{ width: "160px", height: 42 }}
                        disabled={loading || !pSelected.length}
                        onClick={() => {
                            if (!loading) {
                                onSuggest()
                            }
                        }}
                    >
                        <AISuggestionIcon />  {formatMessage({ defaultMessage: "Gợi ý lại ({num})" }, { num: pSelected.length })}
                    </button>
                    <button
                        className="btn btn-primary ml-3"
                        style={{ width: "120px", height: 42 }}
                        disabled={loading || !pSelected.length}
                        onClick={() => {
                            if (!loading) {
                                onSubmit(is_sync)
                            }
                        }}
                    >
                        {formatMessage({ defaultMessage: "Áp dụng ({num})" }, { num: pSelected.length })}
                    </button>
                </div>}
            </Modal.Footer>
        </Modal>
    )
}

export default ModalAIContent