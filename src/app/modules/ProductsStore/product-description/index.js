/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid,jsx-a11y/role-supports-aria-props */
import { Field, useFormikContext } from "formik";
import React, { useMemo, useState } from "react";
import { Accordion, Modal, useAccordionToggle } from 'react-bootstrap';
import { injectIntl } from "react-intl";
import {
  Card,
  CardBody,
  CardHeader,
  TextArea
} from "../../../../_metronic/_partials/controls";
import { TextEditor } from "../../../../_metronic/_partials/controls/forms/TextEditor";
import { TextEditorShopee } from "../../../../_metronic/_partials/controls/forms/TextEditorShopee";
import { TextEditorTiktok } from "../../../../_metronic/_partials/controls/forms/TextEditorTiktok";
import { useProductsUIContext } from "../ProductsUIContext";
import { AISuggestion } from "../../../../components/AISuggestion";
import { DESCRIPTION, DESCRIPTION_EXTEND, DESCRIPTION_HTML, DESCRIPTION_SHORT } from '../constant'
import { AIChecking } from "../../../../components/AIChecking";
import { DES_GENERATED, TYPE_DES, getContent } from "../../../../utils/functionAI";
import { CHANNEL_FACEBOOK } from "../../../../constants";

function CustomToggle({ children, eventKey, title }) {
  const { openBlockDescription, setOpenBlockDescription, btnRefCollapseDescription } = useProductsUIContext();
  const decoratedOnClick = useAccordionToggle(eventKey, () => {
    setOpenBlockDescription(!openBlockDescription);
  });

  return (
    <CardHeader title={title} className="cursor-pointer">
      <div className="d-flex justify-content-between align-items-center" >
        {children}
        <span ref={btnRefCollapseDescription} onClick={decoratedOnClick}>
          <i className={`${(openBlockDescription ? 'fas fa-angle-up ml-2' : 'fas fa-angle-down')} cursor-pointer`} style={{ fontSize: 30 }} />
        </span>
      </div>
    </CardHeader>
  );
};

const _key_change_description = "__change_description"

function ProductDescription(props) {
  const { currentChannel, special_type, categorySelected } = useProductsUIContext();
  const { intl, apply_ai } = props;
  const { values, setFieldValue } = useFormikContext()
  const [errorVideo, setErrorVideo] = useState('');

  const [cpnt, keys] = useMemo(() => {
    const isShopee = currentChannel?.connector_channel_code == 'shopee';
    const isTiktok = currentChannel?.connector_channel_code == 'tiktok';
    const isLazada = currentChannel?.connector_channel_code == 'lazada';
    const isTiki = currentChannel?.connector_channel_code == 'tiki';
    const isUpbase = currentChannel?.connector_channel_code == 'upbase';
    const isHaravan = currentChannel?.connector_channel_code == 'haravan';
    const isFacebook = currentChannel?.connector_channel_code == CHANNEL_FACEBOOK;

    if (isShopee && special_type != 1) return [
      <>
        <p >{intl.formatMessage({ defaultMessage: 'Mô tả dạng văn bản' })}<span style={{ color: 'red' }} >*</span></p>
        <Field
          name={DESCRIPTION}
          component={TextArea}
          placeholder={intl.formatMessage({ defaultMessage: "Nhập mô tả dạng văn bản" })}
          label={''}
          required={false}
          onChanged={() => {
            setFieldValue(_key_change_description, true)
          }}
          customFeedbackLabel={' '}
          cols={['', 'col-12']}
          countChar
          maxChar={'5,000'}
        />
      </>,
      [DESCRIPTION]
    ]
    if (isFacebook) return [
      <>
        <p >{intl.formatMessage({ defaultMessage: 'Mô tả dạng văn bản' })}<span style={{ color: 'red' }} >*</span></p>
        <Field
          name={DESCRIPTION}
          component={TextArea}
          placeholder={intl.formatMessage({ defaultMessage: "Nhập mô tả dạng văn bản" })}
          label={''}
          required={false}
          onChanged={() => {
            setFieldValue(_key_change_description, true)
          }}
          customFeedbackLabel={' '}
          cols={['', 'col-12']}
          countChar
          maxChar={'9,999'}
        />
      </>,
      [DESCRIPTION]
    ]
    if (isTiki) return [
      <>
        <p className='mt-2' >{intl.formatMessage({ defaultMessage: 'Mô tả dạng HTML' })}</p>
        <Field
          name={DESCRIPTION_HTML}
          component={TextEditor}
          placeholder={intl.formatMessage({ defaultMessage: "Nhập mô tả dạng HTML" })}
          label={''}
          required={false}
          customFeedbackLabel={' '}
          cols={['col-12', 'col-12']}
          onBlur={() => {
            setFieldValue(_key_change_description, true)
          }}
        />
      </>
      , [DESCRIPTION_HTML]]
    if (isLazada) return [
      <>
        <p className='mt-2' >{intl.formatMessage({ defaultMessage: 'Mô tả dạng HTML' })}</p>
        <Field
          name={DESCRIPTION_HTML}
          component={TextEditor}
          placeholder={intl.formatMessage({ defaultMessage: "Nhập mô tả dạng HTML" })}
          label={''}
          required={false}
          customFeedbackLabel={' '}
          cols={['col-12', 'col-12']}
          onBlur={() => {
            setFieldValue(_key_change_description, true)
          }}
        />
        <p className='mt-2' >{intl.formatMessage({ defaultMessage: 'Mô tả ngắn' })}</p>
        <Field
          name={DESCRIPTION_SHORT}
          component={TextEditor}
          placeholder={intl.formatMessage({ defaultMessage: "Nhập mô tả ngắn" })}
          label={''}
          required={false}
          customFeedbackLabel={' '}
          cols={['', 'col-12']}
          toolbar={{
            options: ['inline', 'list', 'textAlign', 'history'],
          }}
          onBlur={() => {
            setFieldValue(_key_change_description, true)
          }}
        />
      </>
      , [DESCRIPTION_HTML, DESCRIPTION_SHORT]]
    if (isTiktok) return [
      <>
        <p className='mt-2' >
          {intl.formatMessage({ defaultMessage: `Mô tả dạng HTML ({count}/{max} ảnh)` }, { count: values['description_html_img_count'] || 0, max: 30 })}
          <span style={{ color: 'red' }} >*</span>
        </p>
        <Field
          name={DESCRIPTION_HTML}
          component={TextEditorTiktok}
          placeholder={intl.formatMessage({ defaultMessage: "Nhập mô tả dạng HTML" })}
          label={''}
          required={true}
          customFeedbackLabel={' '}
          cols={['', 'col-12']}
          onErrorUpload={setErrorVideo}
          countChar
          maxChar={'10,000'}
          onBlur={() => {
            setFieldValue(_key_change_description, true)
          }}
        />
      </>
      , [DESCRIPTION_HTML]];
    if (isUpbase) return [
      <>
        <p className='mt-2' >
          {intl.formatMessage({ defaultMessage: `Mô tả dạng HTML ({count}/{max} ảnh)` }, { count: values['description_html_img_count'] || 0, max: 30 })}
          <span style={{ color: 'red' }} >*</span>
        </p>
        <Field
          name={DESCRIPTION_HTML}
          component={TextEditorTiktok}
          placeholder={intl.formatMessage({ defaultMessage: "Nhập mô tả dạng HTML" })}
          label={''}
          required={true}
          customFeedbackLabel={' '}
          cols={['', 'col-12']}
          onErrorUpload={setErrorVideo}
          countChar
          maxChar={'5,000'}
          onBlur={() => {
            setFieldValue(_key_change_description, true)
          }}
        />
      </>
      , [DESCRIPTION_HTML]];
    if (isShopee && special_type == 1) return [
      <>
        <p className='mt-2'>
          {intl.formatMessage({ defaultMessage: `Mô tả kèm hình ảnh ({count}/{max} ảnh)` }, { count: values['description_extend_img_count'] || 0, max: 12 })}
          <span style={{ color: 'red' }} >*</span>
        </p>
        <Field
          name={DESCRIPTION_EXTEND}
          component={TextEditorShopee}
          placeholder={intl.formatMessage({ defaultMessage: "Nhập mô tả kèm hình ảnh" })}
          label={''}
          required={false}
          customFeedbackLabel={' '}
          cols={['', 'col-12']}
          onErrorUpload={setErrorVideo}
          countChar
          maxChar={'5,000'}
          onBlur={() => {
            setFieldValue(_key_change_description, true)
          }}
        />
      </>
      , [DESCRIPTION_EXTEND]];
    if (isHaravan) return [
      <>
        <p className='mt-2' >
          {intl.formatMessage({ defaultMessage: `Mô tả dạng HTML ({count}/{max} ảnh)` }, { count: values['description_html_img_count'] || 0, max: 30 })}
          <span style={{ color: 'red' }} >*</span>
        </p>
        <Field
          name={DESCRIPTION_HTML}
          component={TextEditorTiktok}
          placeholder={intl.formatMessage({ defaultMessage: "Nhập mô tả dạng HTML" })}
          label={''}
          required={true}
          customFeedbackLabel={' '}
          cols={['', 'col-12']}
          onErrorUpload={setErrorVideo}
          countChar
          maxChar={'10,000'}
          onBlur={() => {
            setFieldValue(_key_change_description, true)
          }}
        />
      </>
      , [DESCRIPTION_HTML]];

    return [null, []]
  }, [currentChannel?.connector_channel_code, special_type])

  return (
    <Accordion>
      <Card id='description'>
        <CustomToggle eventKey="description" title={
          <label className="col-form-label d-flex align-items-center">
            {intl.formatMessage({
              defaultMessage: "MÔ TẢ SẢN PHẨM",
            })}
            {!!apply_ai && // special_type != 1 &&
              <>
                <AIChecking
                  type="description"
                  sc_product_id={values?.sc_product_id}
                  category={categorySelected?.display_name || ''}
                  store_id={currentChannel?.value}
                  keyword={keys.map(k => getContent(values[k] || '', special_type).trim()).filter(_ => _).join(", ")}
                  special_type={special_type}
                  setValue={(val) => {
                    if (keys.length > 0) {
                      const k = keys[0];
                      setFieldValue(k, val)
                    }
                  }} />
                <AISuggestion
                  type="description"
                  category={categorySelected?.display_name || ''}
                  keyword={keys.map(k => getContent(values[k] || '', special_type).trim()).filter(_ => _).join(", ")}
                  shouldReset={values[_key_change_description] != false}
                  sc_product_id={values?.sc_product_id}
                  store_id={currentChannel?.value}
                  special_type={special_type}
                  data_special_type={values[DESCRIPTION_EXTEND]}
                  setShouldReset={(v) => {
                    setFieldValue(_key_change_description, v);
                    setFieldValue(DES_GENERATED, true)
                  }}
                  setValue={(val) => {
                    if (keys.length > 0) {
                      const k = keys[0];
                      setFieldValue(k, val)
                    }
                  }} />
              </>}
          </label>} />

        <Accordion.Collapse eventKey="description" >
          <CardBody>
            {cpnt}
          </CardBody>
        </Accordion.Collapse>

        <Modal
          show={errorVideo.length > 0}
          centered
          onHide={() => setErrorVideo('')}
          size='sm'
        >
          <Modal.Body className="overlay overlay-block cursor-default text-center">
            {
              errorVideo == -1 ? <div className="mb-6 text-left" >
                {intl.formatMessage({ defaultMessage: 'Tải hình hảnh không thành công' })}!
                <p>{intl.formatMessage({ defaultMessage: 'Vui lòng kiểm tra lại hình ảnh bạn đã tải lên. Yêu cầu về hình ảnh' })}:</p>
                <p>• {intl.formatMessage({ defaultMessage: 'Chiều cao tối thiểu: 32px' })}</p>
                <p>• {intl.formatMessage({ defaultMessage: 'Chiều rộng tối thiểu: 700px' })}</p>
                <p>• {intl.formatMessage({ defaultMessage: 'Tỷ lệ khung hình: 0.5-32' })}</p>
                <p>• {intl.formatMessage({ defaultMessage: 'Dung lượng ảnh tối đa: 2MB' })}</p>
              </div> : <div className="mb-6 text-left" >
                {errorVideo}
              </div>
            }
            <button
              className="btn btn-primary"
              style={{ width: 80 }}
              onClick={() => setErrorVideo('')}
            >
              {intl.formatMessage({ defaultMessage: 'Đóng' })}
            </button>
          </Modal.Body>
        </Modal>
      </Card>
    </Accordion>
  );
}

export default injectIntl(ProductDescription);