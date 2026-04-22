import React, { useMemo, useRef, useCallback } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useToasts } from 'react-toast-notifications';
import { useIntl } from 'react-intl';
import { handleUploadFileToAPI } from '../api/common/mutation_CreateAssets';

const RichText = ({
    field, // { name, value, onChange, onBlur }
    form: { touched, errors, submitCount, setFieldValue }, // Formik form props
    label,
    withFeedbackLabel = true,
    customFeedbackLabel,
    required = false,
    placeholder = '',
    disabled = false,
    ...props
}) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const quillRef = useRef(null);
    const isTouched = touched[field.name] || submitCount > 0;
    const hasError = errors[field.name] && isTouched;

    const handleImageUpload = useCallback(() => {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();

        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;

            const quill = quillRef.current?.getEditor();
            if (!quill) return;

            let range = quill.getSelection(true);
            if (!range) {
                range = { index: quill.getLength(), length: 0 };
            }

            quill.setSelection(range.index + 1);

            const imageUrl = await handleUploadFileToAPI(
                file,
                (errorMessage) => {
                    console.log('[RichText] Image upload error:', errorMessage);
                    addToast(errorMessage, { appearance: 'error' });
                    quill.deleteText(range.index, range.length + 1);
                }
            );

            if (imageUrl) {
                console.log('[RichText] Image uploaded successfully:', {
                    imageUrl: imageUrl,
                    fileName: file.name,
                    fileSize: file.size,
                });
                quill.deleteText(range.index, range.length + 1);
                quill.insertEmbed(range.index, 'image', imageUrl, 'user');
                quill.setSelection(range.index + 1);

                const updatedContent = quill.root.innerHTML;
                console.log('[RichText] Content after image insert:', {
                    content: updatedContent,
                    contentLength: updatedContent?.length || 0,
                });
            }
        };
    }, [formatMessage, addToast]);

    // Quill modules configuration
    const modules = useMemo(
        () => ({
            toolbar: {
                container: [
                    [{ header: [1, 2, 3, 4, 5, 6, false] }],
                    [{ font: [] }],
                    [{ size: [] }],
                    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                    [
                        { list: 'ordered' },
                        { list: 'bullet' },
                        { indent: '-1' },
                        { indent: '+1' },
                    ],
                    ['link', 'image', 'video'],
                    [{ color: [] }, { background: [] }],
                    [{ align: [] }],
                    ['clean'],
                ],
                handlers: {
                    image: handleImageUpload,
                },
            },
            clipboard: {
                matchVisual: false,
            },
        }),
        [handleImageUpload]
    );

    // Quill formats
    const formats = [
        'header',
        'font',
        'size',
        'bold',
        'italic',
        'underline',
        'strike',
        'blockquote',
        'list',
        'bullet',
        'indent',
        'link',
        'image',
        'video',
        'color',
        'background',
        'align',
    ];

    const handleChange = (content) => {
        console.log('[RichText] Content changed:', {
            fieldName: field.name,
            content: content,
            contentLength: content?.length || 0,
            hasImages: content?.includes('<img') || false,
        });
        setFieldValue(field.name, content);
        setFieldValue('__changed__', true);
        if (props.onChanged) {
            props.onChanged(content);
        }
    };

    const handleBlur = () => {
        console.log('[RichText] Blur - Final content:', {
            fieldName: field.name,
            content: field.value,
            contentLength: field.value?.length || 0,
        });
        if (props.onBlurChange) {
            props.onBlurChange(field.value);
        }
    };

    return (
        <>
            {label && (
                <label className="col-form-label">
                    {label}
                    {required && <span className="text-danger"> *</span>}
                </label>
            )}
            <div className="input-group" style={{ position: 'relative', width: '100%' }}>
                <div
                    className={`rich-text-editor ${hasError ? 'is-invalid' : ''}`}
                    style={{
                        background: '#F7F7FA',
                        width: '100%',
                        overflow: 'visible',
                    }}
                >
                    <ReactQuill
                        ref={quillRef}
                        theme="snow"
                        value={field.value || ''}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        modules={modules}
                        formats={formats}
                        placeholder={placeholder}
                        readOnly={disabled}
                        style={{
                            background: '#fff',
                            border: 'none',
                            borderRadius: 8,
                            border: hasError ? '1px solid #dc3545' : '1px solid #E0E0E0',
                        }}
                    />
                </div>
                {withFeedbackLabel && hasError && (
                    <div className="invalid-feedback" style={{ display: 'block' }}>
                        {errors[field.name]}
                    </div>
                )}
                {withFeedbackLabel && customFeedbackLabel && !hasError && (
                    <div className="text-muted" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        {customFeedbackLabel}
                    </div>
                )}
            </div>
        </>
    );
};

export default RichText;
