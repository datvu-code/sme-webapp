import { PROGRAM_TYPES } from "../const";
import { useIntl } from "react-intl";
import { Field } from "formik";
import { InputVertical } from "../../../../_metronic/_partials/controls";
import LabelField from "./LabelField";

const ProgramRegistration = ({ values, type, isViewOnly = false }) => {
    const { formatMessage } = useIntl();

    return (
        <div className="" style={{ maxWidth: '423px' }}>
            <div className={`mb-5 d-flex align-items-start justify-content-between `} >
                    <div>
                        <div className="mb-2">
                            <LabelField required>
                                {formatMessage({ defaultMessage: 'Điểm thưởng trên mỗi lượt đăng ký tài khoản thành công' })}
                            </LabelField>
                        </div>
                        <Field
                            name="points"
                            component={InputVertical}
                            placeholder="VD:100,000"
                            disabled={isViewOnly}
                            value={values?.points}
                            maxChar={10}
                            addOnRight="Điểm"
                            type="number"
                            style={{ background: 'transparent' }}
                            required
                        />

                    </div>
                </div>
        </div>
    )
}

export default ProgramRegistration;