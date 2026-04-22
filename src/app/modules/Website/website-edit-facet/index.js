import React, { useEffect } from 'react';
import { Formik } from 'formik';
import { useSubheader } from '../../../../_metronic/layout';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import FacetForm from '../components/FacetForm';
import { FacetEditFormProvider, useFacetEditFormContext } from '../context/FacetEditFormContext';

const WebsiteEditFacetFormContainer = () => {
    const { initialValues, validationSchema, handleSubmit, loading, facetData, handleDeleteFacetValue, handleCreateFacetValue, handleUpdateFacetValue, valueListPage, valueListPageSize } = useFacetEditFormContext();
    const { formatMessage } = useIntl();
    const subheader = useSubheader();
    const title = formatMessage({ defaultMessage: 'Chỉnh sửa Facet' });

    useEffect(() => {
        subheader.setTitle(title);
    }, [subheader, title]);

    if (loading) {
        return (
            <>
                <Helmet>
                    <title>{title} - UpS</title>
                    <meta name="description" content={`${title} - UpS`} />
                </Helmet>
                <div>Loading...</div>
            </>
        );
    }

    if (!facetData) {
        return (
            <>
                <Helmet>
                    <title>{title} - UpS</title>
                    <meta name="description" content={`${title} - UpS`} />
                </Helmet>
                <div>Không tìm thấy facet</div>
            </>
        );
    }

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
                enableReinitialize
            >
                <FacetForm
                    isEdit={true}
                    facetData={facetData}
                    onDeleteFacetValue={handleDeleteFacetValue}
                    onAddFacetValue={handleCreateFacetValue}
                    onUpdateFacetValue={handleUpdateFacetValue}
                    valueListPage={valueListPage}
                    valueListPageSize={valueListPageSize}
                />
            </Formik>
        </>
    );
};

const WebsiteEditFacetPage = () => {
    return (
        <FacetEditFormProvider>
            <WebsiteEditFacetFormContainer />
        </FacetEditFormProvider>
    );
};

export default WebsiteEditFacetPage;
