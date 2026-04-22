import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Formik, Form, Field, ErrorMessage, FieldArray } from 'formik';
import { useIntl } from 'react-intl';
import useGetSchema from '../hooks/useGetSchema';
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
import ProgramConditions from '../components/ProgramConditions';

const ProgramDetail = () => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const { programData, loading, initialValues, programType } = useUpdateProgram()
    const titleMessage = useMemo(() => {
        if (programType === 'earn') return formatMessage({
            defaultMessage: 'Chi tiết chương trình tích điểm',
        })

        if (programType === 'redeem') return formatMessage({
            defaultMessage: 'Chi tiết chương trình đổi điểm',
        })
    }, [programType])

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: titleMessage },
        ]);
    }, [setBreadcrumbs, titleMessage]);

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
                        enableReinitialize
                    >
                        {({ errors, touched, values, setFieldValue, setFieldTouched, dirty, handleSubmit, validateForm }) => {

                            return <Form className="w-100">
                                {dirty && (
                                    <RouterPrompt
                                        when={true}
                                        title={formatMessage({ defaultMessage: "Bạn đang tạo chương trình. Mọi thông tin bạn nhập trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?" })}
                                        cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
                                        okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
                                        onOK={() => true}
                                        onCancel={() => false}
                                    />
                                )}

                                <ProgramName values={values} isViewOnly={true} />

                                {
                                    programType === "earn" && (
                                        <ProgramType errors={errors} setFieldValue={setFieldValue} setFieldTouched={setFieldTouched} touched={touched} values={values} isViewOnly={true} />
                                    )
                                }

                                {
                                    programType === "redeem" && (
                                        <ProgramConditions values={values} errors={errors} setFieldValue={setFieldValue} isViewOnly={true} />
                                    )
                                }

                                <ProgramScope errors={errors} touched={touched} setFieldValue={setFieldValue} values={values} setFieldTouched={setFieldTouched} isViewOnly={true} />

                                {values?.event?.value !== 2 && (
                                    <ProgramPointRate 
                                        values={values} 
                                        isViewOnly={true} 
                                        type={programType === 'earn' ? PROGRAM_TYPES.earn : PROGRAM_TYPES.redeem}
                                        setFieldValue={setFieldValue}
                                    />
                                )}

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

export default ProgramDetail
