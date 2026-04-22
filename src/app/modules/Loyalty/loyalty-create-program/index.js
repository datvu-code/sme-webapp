import React, { useLayoutEffect, useMemo, useState } from 'react';
import { Formik, Form, } from 'formik';
import { useIntl } from 'react-intl';
import useCreateProgram from '../hooks/useCreateProgram';
import useGetSchema, { getValidationSchema } from '../hooks/useGetSchema';
import { PROGRAM_TYPES } from '../const'
import ProgramPointRate from '../components/ProgramPointRate';
import ProgramScope from '../components/ProgramScope';
import { Helmet } from 'react-helmet';
import { useSubheader } from '../../../../_metronic/layout';
import ProgramName from '../components/ProgramName';
import ProgramType from '../components/ProgramType';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import ProgramConditions from '../components/ProgramConditions';
import ProgramButtonGroup from '../components/ProgramButtonGroup';
import ErrorModal from '../loyalty-configuration/components/ErrorModal';

const CreateProgram = ({ type }) => {
    const { formatMessage } = useIntl();
    const { handleCreateProgram, formInitialValues, titleMessage, errorModal, handleCloseErrorModal } = useCreateProgram(type);

    const [showLeaveAlert, setShowLeaveAlert] = useState(true);

    const { setBreadcrumbs } = useSubheader();
    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: titleMessage },
        ]);
    }, [setBreadcrumbs, formatMessage]);


    return (
        <section className="w-100 d-flex flex-row justify-content-center align-items-start pb-10" style={{ backgroundColor: 'transparent' }}>

            <Helmet
                titleTemplate={`UpS - ${titleMessage}`}
                defaultTitle={`UpS - ${titleMessage}`}
            >
                <meta
                    name="description"
                    content={`UpS - ${titleMessage}`}
                />
            </Helmet>

            <Formik
                initialValues={formInitialValues}
                validate={(values) => {
                    const schema = getValidationSchema(type, values);
                    try {
                        schema.validateSync(values, { abortEarly: false });
                        return {};
                    } catch (err) {
                        const errors = {};
                        err.inner?.forEach((error) => {
                            if (error.path && !errors[error.path]) errors[error.path] = error.message;
                        });
                        return errors;
                    }
                }}
                onSubmit={(values) => handleCreateProgram(values)}
            >
                {({ errors, touched, values, setFieldValue, setFieldTouched, dirty, handleSubmit, validateForm, setTouched }) => {
                    return <Form className="w-100">
                        {dirty && showLeaveAlert && (
                            <RouterPrompt
                                when={true}
                                title={formatMessage({ defaultMessage: "Bạn đang tạo chương trình. Mọi thông tin bạn nhập trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?" })}
                                cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
                                okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
                                onOK={() => true}
                                onCancel={() => false}
                            />
                        )}

                        <ProgramName values={values} touched={touched} />

                        {
                            type === PROGRAM_TYPES.earn && (
                                <ProgramType errors={errors} setFieldValue={setFieldValue} setFieldTouched={setFieldTouched} touched={touched} values={values} />
                            )
                        }

                        {
                            type === PROGRAM_TYPES.redeem && (
                                <ProgramConditions values={values} setFieldValue={setFieldValue} />
                            )
                        }

                        <ProgramScope errors={errors} touched={touched} setFieldValue={setFieldValue} values={values} setFieldTouched={setFieldTouched} />
                        {values?.event?.value !== 2 && (
                            <ProgramPointRate values={values} type={type} setFieldValue={setFieldValue} />
                        )}
                        <ProgramButtonGroup
                            validateForm={validateForm}
                            onSubmit={handleSubmit}
                            setTouched={setTouched}
                            setShowLeaveAlert={setShowLeaveAlert}
                            cancelPath={'/loyalty/program-list'}
                            submitLabel="Tạo chương trình"
                        />

                    </Form>
                }}
            </Formik>
            {
                type === PROGRAM_TYPES.earn && <ErrorModal
                    size={errorModal.size}
                    show={errorModal.show}
                    onHide={handleCloseErrorModal}
                    title={errorModal.title}
                    message={errorModal.message}
                    actionLabel={errorModal.actionLabel}
                    onAction={errorModal.onAction}
                />
            }

        </section >
    );
};

export default CreateProgram;