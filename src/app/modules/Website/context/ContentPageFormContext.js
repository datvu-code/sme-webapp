import React, { createContext, useContext, useMemo } from 'react';
import { useIntl } from 'react-intl';
import * as Yup from 'yup';

const ContentPageFormContext = createContext();

export function useContentPageFormContext() {
    const context = useContext(ContentPageFormContext);
    if (!context) {
        throw new Error('useContentPageFormContext must be used within ContentPageFormProvider');
    }
    return context;
}

export function ContentPageFormProvider({ children, initialData = null }) {
    const { formatMessage } = useIntl();

    const initialValues = useMemo(() => {
        if (initialData) {
            return {
                title: initialData.title || '',
                content: initialData.content || '',
                seoTitle: initialData.seoTitle || '',
                seoDescription: initialData.seoDescription || '',
                seoPath: initialData.seoPath || '',
                isVisibleInMenu: initialData.isVisibleInMenu !== undefined ? initialData.isVisibleInMenu : false,
                displayType: initialData.displayType || 'visible',
                scheduleDate: initialData.scheduleDate || '',
                scheduleTime: initialData.scheduleTime || '',
            };
        }
        return {
            title: '',
            content: '',
            seoTitle: '',
            seoDescription: '',
            seoPath: '',
            isVisibleInMenu: false,
            displayType: 'visible',
            scheduleDate: '',
            scheduleTime: '',
        };
    }, [initialData]);

    const validationSchema = useMemo(() => {
        return Yup.object().shape({
            title: Yup.string()
                .required(formatMessage({ defaultMessage: 'Vui lòng nhập tiêu đề trang' }))
                .max(50, formatMessage({ defaultMessage: 'Tiêu đề trang không được vượt quá 50 ký tự' }))
                .test('not-whitespace', formatMessage({ defaultMessage: 'Tiêu đề trang không được chỉ chứa khoảng trắng' }), (value) => {
                    return value && value.trim().length > 0;
                })
                .test('no-leading-trailing-whitespace', formatMessage({ defaultMessage: 'Tiêu đề trang không được có khoảng trắng ở đầu hoặc cuối' }), (value) => {
                    if (!value) return true;
                    return value === value.trim();
                }),
            content: Yup.string()
                .required(formatMessage({ defaultMessage: 'Vui lòng nhập nội dung' }))
                .test('not-empty', formatMessage({ defaultMessage: 'Vui lòng nhập nội dung' }), (value) => {
                    if (!value) return false;
                    const textContent = value.replace(/<[^>]*>/g, '').trim();
                    return textContent.length > 0;
                }),
            seoTitle: Yup.string()
                .max(50, formatMessage({ defaultMessage: 'Tiêu đề SEO không được vượt quá 50 ký tự' }))
                .test('not-whitespace', formatMessage({ defaultMessage: 'Tiêu đề SEO không được chỉ chứa khoảng trắng' }), (value) => {
                    if (!value) return true;
                    return value.trim().length > 0;
                })
                .test('no-leading-trailing-whitespace', formatMessage({ defaultMessage: 'Tiêu đề SEO không được có khoảng trắng ở đầu hoặc cuối' }), (value) => {
                    if (!value) return true;
                    return value === value.trim();
                }),
            seoDescription: Yup.string()
                .max(160, formatMessage({ defaultMessage: 'Mô tả trang không được vượt quá 160 ký tự' }))
                .test('not-whitespace', formatMessage({ defaultMessage: 'Mô tả trang không được chỉ chứa khoảng trắng' }), (value) => {
                    if (!value) return true;
                    return value.trim().length > 0;
                })
                .test('no-leading-trailing-whitespace', formatMessage({ defaultMessage: 'Mô tả trang không được có khoảng trắng ở đầu hoặc cuối' }), (value) => {
                    if (!value) return true;
                    return value === value.trim();
                }),
            seoPath: Yup.string()
                .test('not-whitespace', formatMessage({ defaultMessage: 'Đường dẫn không được chỉ chứa khoảng trắng' }), (value) => {
                    if (!value) return true;
                    return value.trim().length > 0;
                }),
        });
    }, [formatMessage]);

    const value = useMemo(() => {
        return {
            initialValues,
            validationSchema,
        };
    }, [initialValues, validationSchema]);

    return (
        <ContentPageFormContext.Provider value={value}>
            {children}
        </ContentPageFormContext.Provider>
    );
}
