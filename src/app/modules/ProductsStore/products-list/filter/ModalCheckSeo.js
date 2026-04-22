import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ProgressBar } from 'react-bootstrap';
import Modal from 'react-bootstrap/Modal';
import { useIntl } from 'react-intl';
import { TYPE_DES, TYPE_TITLE, getCategoryName, getKeyWord, id_key } from '../../../../../utils/functionAI';
import { useLazyQuery, useMutation } from '@apollo/client';
import mutate_scAIAnalyzeSeoScore from '../../../../../graphql/mutate_scAIAnalyzeSeoScore';
import query_scSaleChannelCategoriesByIds from '../../../../../graphql/query_scSaleChannelCategoriesByIds';
import { AICircleProgress } from '../../../../../components/AISuggestion';

const NUM_OF_RQ = 5
const ModalCheckSeo = ({ show, onHide, ids }) => {
    const { formatMessage } = useIntl();
    const [step, setStep] = useState(1);
    const [select, setSelect] = useState([])
    const checking1 = useRef(false)
    const [loadingChecks, setLoadingChecks] = useState({})
    const queueCheck = useRef([])
    const refCategory = useRef(null)
    const [getCategories] = useLazyQuery(query_scSaleChannelCategoriesByIds)
    const [getAIAnalyzeSeoScore] = useMutation(mutate_scAIAnalyzeSeoScore);

    const OPTIONS_CHECK = [{
        value: TYPE_TITLE,
        name: formatMessage({ defaultMessage: "Tên sản phẩm" })
    },
    {
        value: TYPE_DES,
        name: formatMessage({ defaultMessage: "Mô tả sản phẩm" })
    }]

    const onClose = (direct) => {
        onHide(direct);
        setStep(1);
        setSelect([])
    }

    useEffect(() => {
        if (step == 3) {
            onCheck()
        }
    }, [step])

    const onCheck = async () => {
        const products = JSON.parse(JSON.stringify(ids));
        if (!refCategory.current) {
            const category_ids = (products || []).map(p => p?.sc_category_id).filter(Boolean)
            const { data: __categories } = await getCategories({
                variables: {
                    category_ids
                }
            });

            const map_category = {};
            (__categories?.scSaleChannelCategoriesByIds || []).forEach(c => { map_category[c?.id] = [c] });
            refCategory.current = map_category
        }

        checking1.current = true
        let _kw = {};
        let _l = {};
        products.forEach(p => {
            for (let { value: type } of select) {
                const pid = type + "_" + p?.id;
                const __kw = getKeyWord(p, type)
                _kw[pid] = __kw
                _l[pid] = !!__kw
            }
            p.category = refCategory.current[p?.sc_category_id] || [] // xử lý dạng tham chiếu, gắn categry vao product
        })

        let __ = {}
        for (let { value: type } of select) {
            __[type] = [...products]
        }
        queueCheck.current = __;

        setLoadingChecks(_l)
        for (let { value: type } of select) {
            for (let i = 0; i < NUM_OF_RQ; i++) {
                checkWithLimit(_kw, type) // tạo ra 5 thread chạy 'song song', mỗi thread gọi lần lượt api generate
            }
        }
    }

    async function checkWithLimit(_keywords, type) {
        if (!!queueCheck.current[type].length) {
            let _product = queueCheck.current[type].shift();

            while (true) {
                const _id = _product.id;
                const pid = type + "_" + _id
                if (ids.find(p => p?.id == _id)) break; // nếu sp này còn trong ds sp cần sửa, vì trong thời gian chạy sẽ không được đóng popup, không được thay đổi ds sp cần check
                else {
                    // nếu đã bị xoá thì duyệt đến sp tiếp theo
                    _product = queueCheck.current[type].shift();
                    if (!_product) {
                        // nếu không còn sp trong queue thì kết thúc thread này
                        setLoadingChecks(prev => ({ ...prev, [pid]: false })) // làm như này để toàn bộ các key bị loading sẽ được gán về trạng thái false để còn biết là đã xử lý xong hết chưa

                        return;
                    }
                    else {
                        setLoadingChecks(prev => ({ ...prev, [pid]: false }))
                    }
                }
            }
            // đầu ra ở đây luôn có _product
            let category = getCategoryName(_product);
            const pid = type + "_" + _product.id
            getAIAnalyzeSeoScore({
                variables: {
                    type,
                    input_data: [{
                        category,
                        id_key,
                        info: '',
                        keywords: _keywords[pid],
                        sc_product_id: _product?.id,
                        store_id: _product?.store_id
                    }]
                }
            }).then(({ data }) => {
                checkWithLimit(_keywords, type)
            }).finally(() => {
                setLoadingChecks(prev => ({ ...prev, [pid]: false }))
            });
        }
    }

    const currentProgress = useMemo(() => {
        const total = ids?.length * select.length;
        const current = Object.values(loadingChecks).filter(l => !Boolean(l)).length
        const res = Math.floor(current / total * 100);
        (() => {
            if (res == 100) {
                setTimeout(() => {
                    onClose(true);
                }, 1000)
            }
        })()
        return res
    }, [loadingChecks, ids, select])

    return (
        <Modal
            centered size="lg" show={!!show}
            dialogClassName="w-600px"
        >
            <Modal.Header>
                <Modal.Title>
                    {formatMessage({ defaultMessage: "Kiểm tra SEO" })}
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
                    className="checkbox-list"
                >
                    {OPTIONS_CHECK?.map(_option => (
                        <label
                            key={`option-origin-image-${_option.value}`}
                            className="checkbox"
                        >
                            <input
                                type="checkbox"
                                value={_option.value}
                                checked={select.some(_ => _?.value == _option.value)}
                                onChange={(e) => {
                                    const _selected = select.filter(_ => _?.value != _option.value)
                                    if (e.target.checked) {
                                        _selected.push(_option)
                                    }
                                    setSelect(_selected)
                                }}
                            />
                            <span></span>
                            <p className="mb-0">{_option.name}</p>
                        </label>
                    ))}
                </div>}
                {step == 3 && <div>
                    <ProgressBar
                        style={{ height: '24px', fontSize: '14px', borderRadius: "16px" }}
                        now={currentProgress}
                        label={`${currentProgress}%`}
                    />
                    <div className='d-flex align-items-center mt-4'><AICircleProgress /> &nbsp;{formatMessage({ defaultMessage: "Đang kiểm tra chất lượng SEO..." })}</div>
                </div>}
            </Modal.Body>
            <Modal.Footer style={{ justifyContent: "space-between", ...(step != 1 && { border: "none" }) }}>
                {step == 1 ? <a style={{ textDecoration: "underline" }}>
                    {formatMessage({ defaultMessage: "Tìm hiểu cách viết tối ưu nội dung" })}
                </a> : <div />}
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
                        style={{ width: "120px" }}
                        disabled={select.length == 0}
                        onClick={(e) => {
                            if (select.length) {
                                setStep(3);
                            }
                        }}
                    >
                        {formatMessage({ defaultMessage: "Kiểm tra SEO" })}
                    </button>
                </div>}
                {/* {step == 3 && <div>
                    <button
                        className="btn btn-secondary ml-3"
                        style={{ width: "120px" }}
                        disabled={currentProgress < 100}
                        onClick={(e) => {
                            if (!currentProgress < 100) {
                                // điều hướng đến tab Cần tối ưu nội dung
                                onClose(true);
                            }
                        }}
                    >
                        {formatMessage({ defaultMessage: "Đóng" })}
                    </button>
                    <button
                        className="btn btn-primary ml-3"
                        style={{ width: "120px" }}
                        disabled={true}
                    >
                        {formatMessage({ defaultMessage: "Kiểm tra SEO" })}
                    </button>
                </div>} */}
            </Modal.Footer>
        </Modal>
    )
}

export default ModalCheckSeo