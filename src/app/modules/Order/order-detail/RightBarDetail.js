import { useMutation, useQuery } from "@apollo/client";
import clsx from 'clsx';
import React, { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import CreatableSelect from 'react-select/creatable';
import { useToasts } from 'react-toast-notifications';
import { Card } from "../../../../_metronic/_partials/controls";
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import mutate_coUpdateOrderNote from '../../../../graphql/mutate_coUpdateOrderNote';
import query_scGetTags from '../../../../graphql/query_scGetTags';
import EditableNoteVertical from './components/EditableNoteVertical';
import InfoHistory from './components/InfoHistory';
import mutation_scCreateTag from "../../../../graphql/mutation_scCreateTag";
import mutation_scUpdatePackageTags from "../../../../graphql/mutation_scUpdatePackageTags";
import { sources } from "@fingerprintjs/fingerprintjs";
import FileUpload from "./FileUpload";

const RightBarDetail = ({
    dataOrderPackage,
    loadingDetail,
    orderDetail,
    currentTabNote,
    setCurrentTabNote
}) => {
    const { formatMessage } = useIntl()
    const { addToast, removeAllToasts } = useToasts();
    const [currentTags, setCurrentTags] = useState([])
    const [showSelect, setShow] = useState(false)
    const { data: dataTags, loading: loadingGetTag } = useQuery(query_scGetTags) // api này có gọi ở phần filter nên sẽ cache vậy nên mở popup này lên có thể sẽ không nhìn thấy request trong network
    const [createTag, { loading: loadingCreateTag }] = useMutation(mutation_scCreateTag, { refetchQueries: ['scGetTags'] })

    const [updatePackageTags, { loading: loadingSubmit }] = useMutation(mutation_scUpdatePackageTags, { refetchQueries: ['findOrderDetail'] })

    const [addSmeNoteMutation] = useMutation(mutate_coUpdateOrderNote, {
        refetchQueries: ['findOrderDetail']
    })

    const validateFile = ({ size }) => {
        if (size > 2 * 1024 * 1024) {
            return 'Dung lượng ảnh lớn hơn 2Mb';
        }
        return null;
    }

    useEffect(() => {
        if (!!dataOrderPackage && !loadingDetail) {
            // phải load xong thì mới update vào state
            setCurrentTags(dataOrderPackage[0]?.tags || [])
        }
    }, [dataOrderPackage, loadingDetail])

    const onUpdateTag = async (tags) => {
        const res = await updatePackageTags({
            variables: {
                package_id: dataOrderPackage[0]?.package_id,
                tag_ids: tags?.map(_ => _?.id)
            }
        })

        if (!res?.data?.scUpdatePackageTags?.success) {
            addToast(res?.data?.scUpdatePackageTags?.message || formatMessage({ defaultMessage: "Cập nhật tag thất bại" }), { appearance: "error" })
        }
        else {
            addToast(res?.data?.scUpdatePackageTags?.message || formatMessage({ defaultMessage: "Cập nhật tag thành công" }), { appearance: "success" })
        }
    }

    const loading = loadingSubmit || loadingCreateTag || loadingGetTag
    return (
        <div className='col-order-right'>
            <Card className="p-4 mb-4" style={{ minHeight: 150 }}>
                <div className="pb-2" style={{ fontSize: 14, color: '#000', display: "flex", justifyContent: "space-between" }}>
                    <strong>UTM</strong>
                </div>
                <div className="pb-4" style={{ fontSize: 14, color: '#000', display: "flex", justifyContent: "space-between" }}>
                    <span style={{ wordBreak: "break-all" }}>{orderDetail?.findOrderDetail?.utm}</span>
                </div>
                <div className="pb-4" style={{ fontSize: 14, color: '#000', display: "flex", justifyContent: "space-between" }}>
                    <strong>Tag</strong>
                    <AuthorizationWrapper keys={['order_detail_add_tag']}>
                        <div className='cursor-pointer' onClick={() => { setShow(!showSelect) }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#212121" class="bi bi-plus-circle" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4" />
                            </svg>
                        </div>
                    </AuthorizationWrapper>
                </div>
                {!!showSelect && <div className="pb-4">
                    <CreatableSelect
                        placeholder={formatMessage({ defaultMessage: "Nhập tag" })}
                        isMulti
                        isClearable
                        isDisabled={loading}
                        isLoading={loading}
                        value={[]}
                        onChange={async (value, action) => {
                            // tạo 1 cái 1
                            if (value?.length > 0 && value?.some(_value => _value?.label?.trim()?.length > 255)) {
                                removeAllToasts();
                                addToast(formatMessage({ defaultMessage: 'Tag sản phẩm tối đa chỉ được 255 ký tự' }), { appearance: 'error' });
                                return;
                            }

                            for (let tag of value) {
                                // chỉ có 1 phần tử trong value thôi
                                if (currentTags.some(t => t?.name == tag?.label)) {
                                    addToast(formatMessage({ defaultMessage: "Tag đã tồn tại" }), { appearance: 'warning' })
                                    return;
                                }
                                if (!(dataTags?.scGetTags ?? [])?.some(_ => _?.id == tag?.value)) {
                                    // nếu là tạo mới thì gọi api tạo tag luôn
                                    let res = await createTag({ variables: { name: tag?.label } })
                                    if (!res?.data?.scCreateTag?.success) {
                                        addToast(res?.data?.scCreateTag?.message || formatMessage({ defaultMessage: "Tạo tag không thành công!" }), { appearance: 'error' })
                                        return;
                                    }
                                    tag.value = res?.data?.scCreateTag?.tag_id; // gán qua tham chiếu
                                }
                            }

                            let tags = [...currentTags];
                            value?.forEach(t => {
                                if (!tags?.some(_ => _?.id == t?.value)) {
                                    // nếu chưa có thì add vào
                                    tags.push({ id: t?.value, name: t?.label })
                                }
                            })

                            onUpdateTag(tags)
                        }}
                        options={(dataTags?.scGetTags ?? [])?.filter(_ => { if (!!currentTags.some(t => t?.id == _?.id)) return false; return true })?.map(_ => ({ value: _?.id, label: _?.name }))}
                        formatCreateLabel={(inputValue) => formatMessage({ defaultMessage: "Tạo mới: {value}" }, { value: inputValue })}
                    />
                </div>}
                <div className="pb-4 d-flex" style={{ fontSize: 14, color: '#000', flexWrap: "wrap" }}>
                    {currentTags?.map(tag => {
                        return <div className='d-flex'
                            key={tag?.id}
                            style={{ padding: "4px 4px 4px 10px", background: "#21212133", borderRadius: 24, marginRight: 4, marginBottom: 4, alignItems: "center" }}>
                            <span className="line-clamp-single">
                                {tag?.name}
                            </span>
                            <AuthorizationWrapper keys={['order_detail_add_tag']}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="cursor-pointer" viewBox="0 0 16 16"
                                    style={{ flex: "none" }}
                                    onClick={() => {
                                        if (!loadingDetail) {
                                            onUpdateTag(currentTags?.filter(_ => _?.id != tag?.id))
                                        }
                                    }}
                                >
                                    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                                </svg>
                            </AuthorizationWrapper>
                        </div>
                    })}
                </div>

                <AuthorizationWrapper keys={['order_list_order_update_note']}>
                    <div className="pb-2" style={{ fontSize: 14, color: '#000' }}>
                        <strong>{formatMessage({ defaultMessage: 'Đính kèm' })}</strong>
                    </div>
                    <div className="d-flex align-items-start flex-wrap pb-4">
                        {orderDetail?.findOrderDetail?.attachments?.map((file, index) => (
                            <div className="itemsort" style={{ position: 'relative' }}>
                                <FileUpload
                                    key={`order-note-${index}`}
                                    data={{ source: file.source, file_name: file.name }}
                                    accept={".png, .jpg, .jpe, .pdf"}
                                    allowDowload
                                    allowRemove
                                    isSmall
                                    index={index}
                                    validateFile={validateFile}
                                    orderDetail={orderDetail?.findOrderDetail}
                                />
                            </div>
                        ))}
                        {(orderDetail?.findOrderDetail?.attachments?.length ?? 0) < 5 && (
                            <FileUpload
                                multiple={true}
                                required={false}
                                accept={".png, .jpg, .jpe, .pdf"}
                                isSmall
                                orderDetail={orderDetail?.findOrderDetail}
                                validateFile={validateFile}
                            />
                        )}
                    </div>
                </AuthorizationWrapper>
                <div className="pb-4" style={{ fontSize: 14, color: '#000' }}>
                    <strong>{formatMessage({ defaultMessage: 'Ghi chú' })}</strong>
                </div>
                <ul className="nav nav-tabs mb-4" id="myTab" role="tablist" >
                    {[{ status: 'buyer', title: formatMessage({ defaultMessage: 'Người mua' }) }, { status: 'sell', title: formatMessage({ defaultMessage: 'Người bán' }) },]?.map((item, index) => (
                        <li key={`order-note-${index}`} className={clsx(`nav-item`, { active: currentTabNote === item?.status })}>
                            <a className={clsx(`nav-link font-weight-normal`, { active: currentTabNote === item?.status })}
                                style={{ fontSize: '1.1rem', padding: 6 }}
                                onClick={e => {
                                    e.preventDefault();
                                    setCurrentTabNote(item?.status)
                                }}
                            >
                                {item?.title}
                            </a>
                        </li>
                    ))}
                </ul>
                {currentTabNote == 'buyer'
                    ? <span>{orderDetail?.findOrderDetail?.message_to_seller}</span>
                    : <AuthorizationWrapper keys={['order_list_order_update_note']}>
                        <EditableNoteVertical
                            id={orderDetail?.findOrderDetail?.id}
                            text={orderDetail?.findOrderDetail?.sme_note}
                            onConfirm={async (body, callback) => {
                                const { data } = await addSmeNoteMutation({ variables: body })

                                callback();
                                if (!!data?.coUpdateOrderNote?.success) {
                                    addToast(formatMessage({ defaultMessage: 'Cập nhật ghi chú người bán thành công' }), { appearance: 'success' });
                                } else {
                                    addToast(formatMessage({ defaultMessage: 'Cập nhật ghi chú người bán thất bại' }), { appearance: 'error' });
                                }
                            }}
                        />
                    </AuthorizationWrapper>
                }
            </Card>
            <InfoHistory
                orderDetail={orderDetail}
            />
        </div>
    )
}

export default RightBarDetail
