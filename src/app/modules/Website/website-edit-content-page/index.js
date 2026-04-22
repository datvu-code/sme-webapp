import React, { useState, useEffect } from 'react';
import { Formik } from 'formik';
import { useToasts } from 'react-toast-notifications';
import { useHistory, useParams } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { ContentPageFormProvider, useContentPageFormContext } from '../context/ContentPageFormContext';
import ContentForm from '../website-create-content-page/components/ContentForm';
import SEOForm from '../website-create-content-page/components/SEOForm';
import FormStatus from '../website-create-content-page/components/FormStatus';
import { handleUpdateStaticPage } from '../api/staticPage/mutation/mutation_UpdateStaticPages';
import { handleGetStaticPage } from '../api/staticPage/query/query_StaticPage';

const WebsiteEditContentPageFormContainer = () => {
    const { initialValues, validationSchema } = useContentPageFormContext();
    const { addToast } = useToasts();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [formInitialValues, setFormInitialValues] = useState({
        title: '',
        content: '',
        seoTitle: '',
        seoDescription: '',
        seoPath: '',
        isVisibleInMenu: false,
        displayType: 'visible',
        scheduleDate: null,
        scheduleTime: null,
    });

    useEffect(() => {
        const fetchData = async () => {
            if (!id) {
                setLoading(false);
                return;
            }

            setLoading(true);
            const result = await handleGetStaticPage(
                id,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (result) {
                const seoMetadata = result.seoMetadata || {};
                let parsedSeoMetadata = {};
                try {
                    parsedSeoMetadata = typeof seoMetadata === 'string'
                        ? JSON.parse(seoMetadata)
                        : seoMetadata;
                } catch (e) {
                    parsedSeoMetadata = {};
                }

                setFormInitialValues({
                    title: result.content?.title || result.name || '',
                    content: result.content?.htmlBody || '',
                    seoTitle: parsedSeoMetadata?.title || '',
                    seoDescription: parsedSeoMetadata?.description || '',
                    seoPath: result.path || '',
                    isVisibleInMenu: result.isVisibleInMenu || false,
                    displayType: result.isActive ? 'visible' : 'hidden',
                    scheduleDate: result.scheduleDate || null,
                    scheduleTime: result.scheduleTime || null,
                });
            }
            setLoading(false);
        };

        fetchData();
    }, [id, addToast]);

    const handleSubmit = async (values, { setSubmitting }) => {
        try {
            const seoMetadata = {
                title: values.seoTitle || '',
                description: values.seoDescription || '',
            };

            const input = {
                id: id,
                title: values.title || '',
                contentBody: values.content || '',
                seoMetadata: seoMetadata,
                path: values.seoPath || '',
                isVisibleInMenu: values.isVisibleInMenu !== undefined ? values.isVisibleInMenu : false,
                isActive: values.displayType !== 'hidden',
            };

            const result = await handleUpdateStaticPage(
                input,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (!result) {
                setSubmitting(false);
                return;
            }

            addToast(formatMessage({ defaultMessage: 'Cập nhật trang tĩnh thành công' }), { appearance: 'success' });
            history.push('/website/content-page');
        } catch (error) {
            console.error('Error updating static page:', error);
            addToast(
                formatMessage({ defaultMessage: 'Cập nhật trang tĩnh thất bại' }),
                { appearance: 'error' }
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: '24px', textAlign: 'center' }}>
                {formatMessage({ defaultMessage: 'Đang tải...' })}
            </div>
        );
    }

    return (
        <Formik
            initialValues={formInitialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
            enableReinitialize={true}
        >
            <div className="row" style={{ margin: 0 }}>
                <div className="col-lg-10" style={{ paddingRight: '12px' }}>
                    <ContentForm />
                    <SEOForm />
                </div>
                <div className="col-lg-2" style={{ paddingLeft: '12px' }}>
                    <FormStatus />
                </div>
            </div>
        </Formik>
    );
};

const WebsiteEditContentPage = () => {
    return (
        <ContentPageFormProvider>
            <WebsiteEditContentPageFormContainer />
        </ContentPageFormProvider>
    );
};

export default WebsiteEditContentPage;
