import React, { useEffect } from 'react';
import { Formik } from 'formik';
import { useSubheader } from '../../../../_metronic/layout';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import FacetForm from '../components/FacetForm';
import { FacetFormProvider, useFacetFormContext } from '../context/FacetFormContext';

const WebsiteCreateFacetFormContainer = () => {
    const { initialValues, validationSchema, handleSubmit } = useFacetFormContext();
    const { formatMessage } = useIntl();
    const subheader = useSubheader();
    const title = formatMessage({ defaultMessage: 'Tạo Facet mới' });

    useEffect(() => {
        subheader.setTitle(title);
    }, [subheader, title]);

    return (
        <>
            <Helmet>
                <title>{title} - UpS</title>
                <meta name="description" content={`${title} - UpS`} />
            </Helmet>
            <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
            >
                <FacetForm />
            </Formik>
        </>
    );
};

const WebsiteCreateFacetPage = ({ initialData = null }) => {
    return (
        <FacetFormProvider initialData={initialData}>
            <WebsiteCreateFacetFormContainer />
        </FacetFormProvider>
    );
};

export default WebsiteCreateFacetPage;