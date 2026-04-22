import { useLazyQuery, useMutation } from '@apollo/client';
import { Field, useFormikContext } from 'formik';
import React, { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import CreatableSelect from 'react-select/creatable';
import { useToasts } from 'react-toast-notifications';
import { TextArea } from '../../../../../../_metronic/_partials/controls';
import mutation_scCreateTag from '../../../../../../graphql/mutation_scCreateTag';
import mutation_scUpdatePackageTags from '../../../../../../graphql/mutation_scUpdatePackageTags';
import mutate_coUpdateOrderNote from '../../../../../../graphql/mutate_coUpdateOrderNote';
import mutate_coSaveAttachmentOrder from '../../../../../../graphql/mutate_coSaveAttachmentOrder';
import query_scGetTags from '../../../../../../graphql/query_scGetTags';
import { useOrderScript } from '../../OrderV2Script';
import { ORDER_V2_KEYS } from '../../scripts';
import FileUpload from './FileUpload';
import { randomString } from '../../../../../../utils';

const NoteAndTag = () => {
    const [noteType, setNoteType] = useState(ORDER_V2_KEYS.sme_note); // message_to_seller | sme_note
    const { formatMessage } = useIntl()
    const { setValues, values, setFieldValue } = useFormikContext()

    const [getTags, { data: dataTags, loading: loadingGetTag }] = useLazyQuery(query_scGetTags) // api này có gọi ở phần filter nên sẽ cache vậy nên mở popup này lên có thể sẽ không nhìn thấy request trong network
    const [createTag, { loading: loadingCreateTag }] = useMutation(mutation_scCreateTag, { refetchQueries: ['scGetTags'] })
    const { addToast, removeAllToasts } = useToasts();
    const { scripts } = useOrderScript()

    const isView = scripts?.is_view;
    const orderId = values?.order_id;
    const package_id = values?.package_id;

    const [updatePackageTags] = useMutation(mutation_scUpdatePackageTags, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail', 'scGetOrder']
    });

    const [updateOrderNote] = useMutation(mutate_coUpdateOrderNote, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail', 'scGetOrder']
    });

    const [saveAttachmentOrder] = useMutation(mutate_coSaveAttachmentOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail', 'scGetOrder']
    });



    const currentTags = useMemo(() => {
        return values?.tags || []
    }, [values?.tags])
    const loadingTag = loadingCreateTag || loadingGetTag

    const [script_message_to_seller,
        script_sme_note,
        script_tag,
    ] = useMemo(() => {
        return [
            scripts[ORDER_V2_KEYS.message_to_seller],
            scripts[ORDER_V2_KEYS.sme_note],
            scripts[ORDER_V2_KEYS.tags],
        ]
    }, [scripts])

    const validateFile = ({ size }) => {
        if (size > 2 * 1024 * 1024) {
            return 'Dung lượng ảnh lớn hơn 2Mb';
        }
        return null;
    }

    const handleSaveAttachments = async (attachments) => {
        if (!isView || !orderId) return;
        try {
            const attachmentsData = attachments?.map(att => ({
                source: att?.source,
                name: att?.name || att?.file?.name
            })) || [];
            const { data } = await saveAttachmentOrder({
                variables: {
                    order_id: orderId,
                    attachments: attachmentsData
                }
            });
            if (data?.coSaveAttachmentOrder?.success) {
                addToast(formatMessage({ defaultMessage: 'Cập nhật file thành công' }), { appearance: 'success' });
            } else {
                addToast(data?.coSaveAttachmentOrder?.message || formatMessage({ defaultMessage: 'Cập nhật file thất bại' }), { appearance: 'error' });
            }
        } catch (error) {
            console.error('Error saving attachments:', error);
            addToast(formatMessage({ defaultMessage: 'Cập nhật file thất bại' }), { appearance: 'error' });
        }
    };

    const handleSaveTags = async (tags) => {
        if (!isView || !package_id) return;
        try {
            const { data } = await updatePackageTags({
                variables: {
                    package_id: package_id,
                    tag_ids: tags?.map(t => t?.id || t?.value) || []
                }
            });
            if (data?.scUpdatePackageTags?.success) {
                addToast(formatMessage({ defaultMessage: 'Cập nhật tag thành công' }), { appearance: 'success' });
            } else {
                addToast(data?.scUpdatePackageTags?.message || formatMessage({ defaultMessage: 'Cập nhật tag thất bại' }), { appearance: 'error' });
            }
        } catch (error) {
            console.error('Error saving tags:', error);
            addToast(formatMessage({ defaultMessage: 'Cập nhật tag thất bại' }), { appearance: 'error' });
        }
    };

    const handleSaveNote = async (noteType, noteValue) => {
        if (!isView || !orderId) return;
        try {
            const body = noteType === ORDER_V2_KEYS.sme_note
                ? { sme_note: noteValue, list_order_id: [orderId] }
                : { message_to_seller: noteValue, list_order_id: [orderId] };
            const { data } = await updateOrderNote({
                variables: body
            });
            if (data?.coUpdateOrderNote?.success) {
            } else {
                addToast(data?.coUpdateOrderNote?.message || formatMessage({ defaultMessage: 'Cập nhật ghi chú thất bại' }), { appearance: 'error' });
            }
        } catch (error) {
            console.error('Error saving note:', error);
            addToast(formatMessage({ defaultMessage: 'Cập nhật ghi chú thất bại' }), { appearance: 'error' });
        }
    };

    return <>
        <div className=''>
            {formatMessage({ defaultMessage: "Đính kèm" })}
        </div>
        <div>
            <div className="d-flex align-items-start flex-wrap my-1">
                {values?.attachments?.map((file, index) => (
                    <div className="itemsort" style={{ position: 'relative' }}>
                        <FileUpload
                            key={`order-note-${index}`}
                            data={file}
                            accept={".png, .jpg, .jpe, .pdf"}
                            allowDowload
                            allowRemove
                            isSmall
                            validateFile={validateFile}
                            disabled={isView ? false : undefined}

                            onRemove={async () => {
                                let newImgs = [...values[ORDER_V2_KEYS.attachments]];
                                newImgs.splice(index, 1);
                                setFieldValue(ORDER_V2_KEYS.attachments, newImgs);
                                if (isView) {
                                    await handleSaveAttachments(newImgs);
                                }
                            }}
                            onUploadSuccess={async (dataAsset, id) => {
                                const newAttachments = values[ORDER_V2_KEYS.attachments].map(_ff => {
                                    if (_ff.id === id) {
                                        return dataAsset;
                                    }
                                    return _ff;
                                });

                                setFieldValue(ORDER_V2_KEYS.attachments, newAttachments);
                                if (isView) {
                                    await handleSaveAttachments(newAttachments);
                                }
                            }}
                        />
                    </div>
                ))}
                {values?.attachments?.length < 5 && (
                    <FileUpload
                        multiple={true}
                        required={false}
                        isSmall
                        accept={".png, .jpg, .jpe, .pdf"}
                        validateFile={validateFile}
                        disabled={isView ? false : undefined}
                        onChooseFile={async (files) => {
                            const newAttachments = values[ORDER_V2_KEYS.attachments]
                                .concat(
                                    files.map(_file => ({
                                        id: randomString(12),
                                        file: _file,
                                        refFile: _file,
                                        name: _file?.name
                                    }))
                                )
                                .slice(0, 5);

                            setFieldValue(ORDER_V2_KEYS.attachments, newAttachments);
                        }}
                    />
                )}
            </div>
        </div>
        <div className=''>
            {formatMessage({ defaultMessage: "Ghi chú" })}
        </div>
        <div className="mb-3">
            <div className="d-flex gap-2 my-4">
                <button
                    className={`btn btn-sm rounded-pill ${noteType === 'sme_note' ? 'border-primary' : 'border-secondary'}`}
                    onClick={() => setNoteType('sme_note')}
                >
                    {script_sme_note?.label}
                </button>
                <button
                    className={`btn btn-sm rounded-pill ml-3 ${noteType === 'message_to_seller' ? 'border-primary' : 'border-secondary'}`}
                    onClick={() => setNoteType('message_to_seller')}
                >
                    {script_message_to_seller?.label}
                </button>
            </div>
            {noteType == ORDER_V2_KEYS.message_to_seller && <Field
                name={script_message_to_seller?.name}
                component={TextArea}
                rows={3}
                cols={['col-12', 'col-12']}
                countChar
                maxChar={500}
                maxLength={500}
                label={''}
                disabled={isView ? false : script_message_to_seller.disable}
                placeholder={script_message_to_seller?.placeholder}
                nametxt={"--"}
                customFeedbackLabel={' '}
                onBlurChange={(value) => {
                    if (isView) {
                        handleSaveNote(ORDER_V2_KEYS.message_to_seller, value);
                    }
                }}
            />}
            {noteType == ORDER_V2_KEYS.sme_note && <Field
                name={script_sme_note?.name}
                component={TextArea}
                rows={3}
                cols={['col-12', 'col-12']}
                countChar
                disabled={isView ? false : script_sme_note.disable}
                maxChar={500}
                maxLength={500}
                label={''}
                placeholder={script_sme_note?.placeholder}
                nametxt={"--"}
                customFeedbackLabel={' '}
                onBlurChange={(value) => {
                    if (isView) {
                        handleSaveNote(ORDER_V2_KEYS.sme_note, value);
                    }
                }}
            />}
        </div>
        <div>
            <label className="form-label">{script_tag?.label}</label>
            <div className="pb-4">
                <CreatableSelect
                    placeholder={script_tag?.placeholder}
                    isMulti
                    isClearable
                    value={values?.tags || []}
                    isDisabled={loadingTag || (isView ? false : script_tag.disable)}
                    isLoading={loadingTag}
                    onChange={async (value, action) => {
                        // tạo 1 cái 1
                        if (!value) {
                            setValues({
                                ...values,
                                tags: []
                            });
                            return;
                        }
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
                        setValues({
                            ...values,
                            tags: value
                        });
                        if (isView) {
                            await handleSaveTags(value);
                        }
                    }}
                    onFocus={() => { if (!dataTags?.scGetTags?.length) getTags() }}
                    options={(dataTags?.scGetTags ?? [])?.filter(_ => { if (!!currentTags.some(t => t?.id == _?.id)) return false; return true })?.map(_ => ({ value: _?.id, label: _?.name }))}
                    formatCreateLabel={(inputValue) => formatMessage({ defaultMessage: "Tạo mới: {value}" }, { value: inputValue })}
                />
            </div>
        </div>
    </>
}

export default NoteAndTag