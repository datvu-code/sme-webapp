import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Formik, Form, Field, ErrorMessage, FieldArray } from 'formik';
import { useIntl } from 'react-intl';
import useGetSchema, { getValidationSchema } from '../hooks/useGetSchema';
import { PROGRAM_TYPES } from '../const'
import ProgramPointRate from '../components/ProgramPointRate';
import ProgramScope from '../components/ProgramScope';
import { Helmet } from 'react-helmet';
import { useSubheader } from '../../../../_metronic/layout';
import ProgramName from '../components/ProgramName';
import ProgramType from '../components/ProgramType';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import { CircularProgress } from '@material-ui/core';
import useUpdateProgram from '../hooks/useUpdateProgram';
import ProgramButtonGroup from '../components/ProgramButtonGroup';
import ProgramConditions from '../components/ProgramConditions';
import { useToasts } from 'react-toast-notifications';

const ProgramEdit = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const { setBreadcrumbs } = useSubheader();
    const { programData, loading, handleUpdateProgram, initialValues, isViewOnlyForm, programType } = useUpdateProgram()

    const titleMessage = useMemo(() => {
        if (programType === 'earn') return formatMessage({
            defaultMessage: 'Chỉnh sửa chương trình tích điểm',
        })

        if (programType === 'redeem') return formatMessage({
            defaultMessage: 'Chỉnh sửa chương trình đổi điểm',
        })
    }, [programType])

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: titleMessage },
        ]);
    }, [setBreadcrumbs, titleMessage]);

    const currentTime = new Date()
    const settedStarttime = new Date(programData?.effectiveFrom)
    const [showLeaveAlert, setShowLeaveAlert] = useState(true);

    return !loading ? (
        programData ?
            (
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
                        initialValues={initialValues}
                        validate={(values) => {
                            if (isViewOnlyForm || currentTime > settedStarttime) return {};
                            const schema = getValidationSchema(programType === "earn" ? PROGRAM_TYPES.earn : PROGRAM_TYPES.redeem, values);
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
                        enableReinitialize
                        onSubmit={(values) => {
                            if (isViewOnlyForm || currentTime > settedStarttime) {
                                addToast(formatMessage({ defaultMessage: `Không thể chỉnh sửa chương trình khi chương trình đang diễn ra (hoặc đã kết thúc)` }), { appearance: 'error' });
                                return;
                            }

                            handleUpdateProgram(values)
                        }}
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

                                <ProgramName values={values} />

                                {
                                    programType === "earn" && (
                                        <ProgramType errors={errors} setFieldValue={setFieldValue} setFieldTouched={setFieldTouched} touched={touched} values={values} />
                                    )
                                }

                                {
                                    programType === "redeem" && (
                                        <ProgramConditions values={values} errors={errors} setFieldValue={setFieldValue} />
                                    )
                                }

                                <ProgramScope errors={errors} touched={touched} setFieldValue={setFieldValue} values={values} setFieldTouched={setFieldTouched} />

                                {values?.event?.value !== 2 && (
                                    <ProgramPointRate values={values} type={programType === 'earn' ? PROGRAM_TYPES.earn : PROGRAM_TYPES.redeem} setFieldValue={setFieldValue} />
                                )}

                                <ProgramButtonGroup
                                    validateForm={validateForm}
                                    onSubmit={handleSubmit}
                                    setShowLeaveAlert={setShowLeaveAlert}
                                    setTouched={setTouched}
                                    cancelPath={programType === "earn" ? "/loyalty/program-list" : "/loyalty/program-list?program_type=redeem"}
                                    submitLabel="Thay đổi chương trình"
                                    cancelLabel={isViewOnlyForm ? 'Hủy bỏ' : 'Quay lại'}
                                />

                            </Form>
                        }}
                    </Formik>
                </section >
            ) :
            <div className="mt-8" style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
                <strong style={{ fontSize: 24, color: "#000", marginLeft: '12.5px' }}>
                    {formatMessage({ defaultMessage: 'Chương trình không tồn tại !' })}
                </strong>
            </div>
    ) : <div className="splash-screen mt-8" style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <CircularProgress className="splash-screen-spinner" />
    </div>
}

export default ProgramEdit
