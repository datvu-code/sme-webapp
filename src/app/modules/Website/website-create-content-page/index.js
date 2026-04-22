import React from 'react';
import { Formik } from 'formik';
import { useToasts } from 'react-toast-notifications';
import { useHistory } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { ContentPageFormProvider, useContentPageFormContext } from '../context/ContentPageFormContext';
import ContentForm from './components/ContentForm';
import SEOForm from './components/SEOForm';
import FormStatus from './components/FormStatus';
import { DEFAULT_THEME_ID } from '../api/const';
import { handleCreateStaticPage } from '../api/staticPage/mutation/mutation_CreateStaticPages';

const WebsiteCreateContentPageFormContainer = () => {
    const { initialValues, validationSchema } = useContentPageFormContext();
    const { addToast } = useToasts();
    const history = useHistory();
    const { formatMessage } = useIntl();

    const handleSubmit = async (values, { setSubmitting }) => {
        try {
            // Prepare SEO metadata
            const seoMetadata = {
                title: values.seoTitle || '',
                description: values.seoDescription || '',
            };

            // Prepare input for createStaticPage
            const input = {
                themeId: DEFAULT_THEME_ID,
                title: values.title || '',
                contentBody: values.content || '',
                seoMetadata: seoMetadata,
                path: values.seoPath || '',
                isVisibleInMenu: values.isVisibleInMenu !== undefined ? values.isVisibleInMenu : false,
            };

            const result = await handleCreateStaticPage(
                input,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (!result) {
                setSubmitting(false);
                return;
            }

            addToast(formatMessage({ defaultMessage: 'Tạo trang tĩnh thành công' }), { appearance: 'success' });
            history.push('/website/content-page');
        } catch (error) {
            console.error('Error creating static page:', error);
            addToast(
                formatMessage({ defaultMessage: 'Tạo trang tĩnh thất bại' }),
                { appearance: 'error' }
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
        >
            <div className="row" style={{ margin: 0 }}>
                <div className="col-lg-8" style={{ paddingRight: '12px' }}>
                    <ContentForm />
                    <SEOForm />
                </div>
                <div className="col-lg-4" style={{ paddingLeft: '12px' }}>
                    <FormStatus />
                </div>
            </div>
        </Formik>
    );
};

const WebsiteCreateContentPageForm = ({ initialData = null }) => {
    return (
        <ContentPageFormProvider initialData={initialData}>
            <WebsiteCreateContentPageFormContainer />
        </ContentPageFormProvider>
    );
};

export default WebsiteCreateContentPageForm;
