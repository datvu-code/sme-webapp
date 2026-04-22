import { Field } from 'formik'
import React, { useMemo } from 'react'
import { useIntl } from 'react-intl'
import { useCustomerInfoScript } from '../CustomerInfoScript'
import { CUSTOMER_INFO_SCRIPT } from '../customer-info-script'
import { Card, CardBody, InputVertical } from '../../../../../_metronic/_partials/controls'

const DEFAULT_HEIGHT = 95
const SectionInfoIdentifier = () => {
  const { formatMessage } = useIntl()
  const { scripts } = useCustomerInfoScript()

  const [
    script_name,
    script_phone,
    script_tax_code,
    script_email,
    script_personal_id_code,
    script_global_fb_id,
  ] = useMemo(() => {
    return [
      scripts[CUSTOMER_INFO_SCRIPT.name],
      scripts[CUSTOMER_INFO_SCRIPT.phone],
      scripts[CUSTOMER_INFO_SCRIPT.tax_code],
      scripts[CUSTOMER_INFO_SCRIPT.email],
      scripts[CUSTOMER_INFO_SCRIPT.personal_id_code],
      scripts[CUSTOMER_INFO_SCRIPT.global_fb_id],
    ]
  }, [scripts])

  return (
    <Card>
      <CardBody className="row mb-3">
        <h5 className='col-12 mb-3'>
          {formatMessage({ defaultMessage: "Thông tin định danh" })}
        </h5>
        <>
          <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
            <Field
              name={script_name?.name}
              component={InputVertical}
              label={script_name.label}
              placeholder={script_name.placeholder}
              required={script_name.required}
              // disabled={script_fullname.disable}
              customFeedbackLabel={' '}
              style={{ background: "#fff" }}
            />
          </div>
          
          <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
            <Field
              name={script_phone?.name}
              component={InputVertical}
              label={script_phone.label}
              placeholder={script_phone.placeholder}
              required={script_phone.required}
              // disabled={script_phone.disable}
              customFeedbackLabel={' '}
              style={{ background: "#fff" }}
            />
          </div>

          <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
            <Field
              name={script_tax_code?.name}
              component={InputVertical}
              label={script_tax_code.label}
              placeholder={script_tax_code.placeholder}
              required={false}
              // disabled={script_email.disable}
              customFeedbackLabel={' '}
              style={{ background: "#fff" }}
            />
          </div>

          <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
            <Field
              name={script_email?.name}
              component={InputVertical}
              label={script_email.label}
              placeholder={script_email.placeholder}
              required={script_email.required}
              // disabled={script_email.disable}
              customFeedbackLabel={' '}
              style={{ background: "#fff" }}
            />
          </div>

          <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
            <Field
              name={script_personal_id_code?.name}
              component={InputVertical}
              label={script_personal_id_code.label}
              placeholder={script_personal_id_code.placeholder}
              required={false}
              // disabled={script_email.disable}
              customFeedbackLabel={' '}
              style={{ background: "#fff" }}
            />
          </div>

          <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
            <Field
              name={script_global_fb_id?.name}
              component={InputVertical}
              label={script_global_fb_id.label}
              placeholder={script_global_fb_id.placeholder}
              required={false}
              // disabled={script_email.disable}
              customFeedbackLabel={' '}
              style={{ background: "#fff" }}
            />
          </div>
        </>
      </CardBody>
    </Card>
  )
}

export default SectionInfoIdentifier