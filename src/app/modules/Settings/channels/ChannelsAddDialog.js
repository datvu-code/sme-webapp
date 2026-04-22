import React, { useCallback, useEffect, useMemo, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { FormattedMessage, useIntl } from "react-intl";
import op_connector_channels from '../../../../graphql/op_connector_channels'
import scSaleAuthorizationUrl from '../../../../graphql/scSaleAuthorizationUrl'
import { useLazyQuery, useQuery } from "@apollo/client";
import AddStoreDialog from "./AddStoreDialog";
import DialogConnectChannelAuthTypeKey from "./DialogConnectChannelAuthTypeKey";
import { CHANNEL_FACEBOOK, CHANNEL_HARAVAN } from "../../../../constants";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import query_scConversationAuthorizationUrl from "../../../../graphql/query_scConversationAuthorizationUrl";
import { useToasts } from "react-toast-notifications";
import queryString from "querystring";
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";

const REGISTED_BUSSINESS = 1;
const NOT_REGISTED_BUSSINESS = 0;

function ChannelsAddDialog({ show, onHide }) {
  const [addStoreDialog, setAddStoreDialog] = useState(null)
  const { data } = useQuery(op_connector_channels)
  const [authorize, { data: dataAuthozie, loading }] = useLazyQuery(scSaleAuthorizationUrl)
  const [connectFB, setConnectFB] = useState('');
  const [connectHaravan, setConnectHaravan] = useState('');
  const _onHide = useMemo(() => {
    if (!!dataAuthozie || loading) {
      return null
    }
    return onHide
  }, [dataAuthozie, loading])

  const saveClick = useCallback((channelSelected, name, type) => {
    if (channelSelected == CHANNEL_FACEBOOK) {
      setConnectFB(channelSelected);
      return;
    }
    if (channelSelected == CHANNEL_HARAVAN) {
      setConnectHaravan(channelSelected);
      return;
    }
    if (channelSelected == 'other' || type == "key") {
      setAddStoreDialog({ channelSelected, name, type }) // đang dùng lại luôn logic cũ nên đoạn này hơi không được clear
      return
    }
    authorize({
      variables: {
        connector_channel_code: channelSelected
      }
    })
  }, []);

  const logo_asset_url_haravan = data?.op_connector_channels?.find(_ => _.code == CHANNEL_HARAVAN)?.logo_asset_url

  console.log(logo_asset_url_haravan)
  useMemo(() => {
    if (!!dataAuthozie && !!dataAuthozie.scSaleAuthorizationUrl && !!dataAuthozie.scSaleAuthorizationUrl.authorization_url) {
      window.location.replace(dataAuthozie.scSaleAuthorizationUrl.authorization_url)
    }

  }, [dataAuthozie])

  if (connectFB) return <ModalConnectFacebook connectFB={connectFB} setConnectFB={setConnectFB} />
  if (connectHaravan)
    return (
      <ModalConnectHaravan
        connectHaravan={connectHaravan}
        setConnectHaravan={setConnectHaravan}
        logo_asset_url_haravan={logo_asset_url_haravan}
        authorize={authorize}
      />)
  return (<>
    <Modal
      show={show}
      onHide={() => {
        _onHide()
      }}
      aria-labelledby="example-modal-sizes-title-lg"
      centered
      size='md'
      backdrop={(!_onHide) ? 'static' : true}
    >
      <Modal.Header className="px-4 py-4">
        <h5><FormattedMessage defaultMessage="Thêm gian hàng" /></h5>
        <div className="cursor-pointer" onClick={() => { _onHide() }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-x" viewBox="0 0 16 16">
            <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
          </svg>
        </div>
      </Modal.Header>
      <Modal.Body className="overlay overlay-block cursor-default py-4 px-2">
        {addStoreDialog?.channelSelected == "other" && <AddStoreDialog show={addStoreDialog?.channelSelected == "other"} onHide={() => {
          onHide()
          setAddStoreDialog(null)
        }} />}
        <div className="px-4" style={{ display: 'grid', gridTemplateColumns: "1fr 1fr" }}>
          {
            (data?.op_connector_channels || []).map(_channel => {
              return (
                <div key={_channel.code} className="mx-8 mt-3 mb-1 d-flex justify-content-between align-items-center" style={{ width: "160px" }}>
                  <div className="d-flex align-items-center">
                    <div style={{ width: 30, height: 30, marginRight: "8px" }}>{_channel.logo_asset_url && <img src={_channel.logo_asset_url} className={` mr-2`}
                      style={{ width: 30 }} />}
                    </div>
                    {_channel.name}
                  </div>
                  <span className="mx-2 text-primary cursor-pointer"
                    onClick={() => {
                      saveClick(_channel.code, _channel?.name, _channel?.authorization_type)
                    }}
                  >Thêm +</span>
                </div>
              )
            })
          }
        </div>
      </Modal.Body>
      <Modal.Footer className="form px-4 py-2" style={{ justifyContent: 'end' }} >
        <div className="form-group">
          <button
            type="button"
            onClick={() => {
              _onHide()
            }}
            disabled={!_onHide}
            className="btn btn-primary"
            style={{ width: 100 }}
          >
            <span className="font-weight-boldest"><FormattedMessage defaultMessage="Đóng" /></span>
          </button>
        </div>
      </Modal.Footer>
    </Modal>

    {addStoreDialog?.type == "key" &&
      <DialogConnectChannelAuthTypeKey
        show={!!addStoreDialog}
        onHide={(e) => {
          setAddStoreDialog(null);
          if (!!e) onHide()
        }}
        code={addStoreDialog?.channelSelected}
        name={addStoreDialog?.name}
      />}
  </>
  );
}

const COUNT_DOWN = 5;

export const ModalConnectFacebook = ({
  connectFB,
  setConnectFB,
  ups_redirect_uri = "",
}) => {
  const options = [
    {
      value: NOT_REGISTED_BUSSINESS,
      name: <FormattedMessage defaultMessage="Chưa đăng ký tài khoản doanh nghiệp" />
    },
    {
      value: REGISTED_BUSSINESS,
      name: <FormattedMessage defaultMessage="Đã đăng ký tài khoản doanh nghiệp" />
    }
  ]
  const { addToast } = useToasts()
  const { formatMessage } = useIntl()
  const [optionConnect, setOptionConnect] = useState(options[0])
  const [step, setStep] = useState(1);
  const [countDown, setCountDown] = useState(COUNT_DOWN);
  const [check, setCheck] = useState(0)
  const [authorizeFB] = useLazyQuery(query_scConversationAuthorizationUrl)
  const onAddFacebook = async () => {
    const variables = {
      connector_channel_code: connectFB,
      is_business: optionConnect.value,
      on_conversion: check
    }
    try {
      authorizeFB({
        variables
      }).then(({ data }) => {
        if (data?.scConversationAuthorizationUrl?.authorization_url) {
          const start_param_index = data?.scConversationAuthorizationUrl?.authorization_url?.indexOf("?");
          const _param = queryString.parse(data?.scConversationAuthorizationUrl?.authorization_url?.slice(start_param_index + 1, data?.scConversationAuthorizationUrl?.authorization_url?.length));
          const _url = data?.scConversationAuthorizationUrl?.authorization_url?.slice(0, start_param_index) + "?" + queryString.stringify({ ..._param, state: _param?.state + "_" + (ups_redirect_uri || window.location.origin + "/setting/channels") + "_" + check + "_" + optionConnect.value })

          console.log(_url, data?.scConversationAuthorizationUrl?.authorization_url, _param);
          window.location.replace(_url);
        } else {
          addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra, xin vui lòng thử lại" }), { appearance: "error" });
        }
      });
    } catch (error) {
      addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra, xin vui lòng thử lại!" }), { appearance: "error" });
    }
  };

  useEffect(() => {
    if (step == 2) {
      if (countDown > 0) {
        setTimeout(() => {
          setCountDown(countDown - 1)
        }, 1000)
      }
    }
  }, [step, countDown])

  const onHidePopupConnectFB = () => {
    setConnectFB('');
    setOptionConnect(options[0])
    setStep(1);
    setCountDown(COUNT_DOWN);
    setCheck(false)
  }

  return !!connectFB ? <Modal
    show={!!connectFB}
    onHide={() => {
      onHidePopupConnectFB()
    }}
    aria-labelledby="example-modal-sizes-title-lg"
    centered
    size='md'
    dialogClassName={step == 2 ? "w-950px max-w-950px" : ""}
  >
    <Modal.Header className="px-4 py-4">
      <h5>
        {step == 1 && <FormattedMessage defaultMessage="Chọn thông tin" />}
        {step == 2 && <FormattedMessage defaultMessage="Một số lưu ý khi kết nối Facebook" />}
      </h5>
      <div className="cursor-pointer" onClick={() => {
        onHidePopupConnectFB()
      }}>
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-x" viewBox="0 0 16 16">
          <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
        </svg>
      </div>
    </Modal.Header>
    {step == 1 && <Modal.Body>
      <div className="radio-list">
        {options.map(_option => (
          <label
            key={`option-origin-image-${_option.value}`}
            className="radio"
          >
            <input
              type="radio"
              value={_option.value}
              checked={optionConnect.value == _option.value}
              onChange={(e) => {
                if (e.target.checked) {
                  setOptionConnect(_option)
                }
              }}
            />
            <span></span>
            <p className="mb-0">{_option.name}</p>
          </label>
        ))}
        <div className="d-flex align-items-center">
          {formatMessage({ defaultMessage: "Đồng bộ dữ liệu mua hàng lên Meta Conversion API" })} &nbsp;
          <TooltipWrapper note={formatMessage({ defaultMessage: "Dữ liệu mua sắm sẽ được tổng hợp từ UpS và đẩy lên Facebook, giúp cho việc chạy quảng cáo được hiệu quả hơn." })}>
            <QuestionIcon />
          </TooltipWrapper>
          <span className="switch d-flex justify-content-center ml-4" style={{ transform: 'scale(0.8)' }}>
            <label>
              <input
                type={'checkbox'}
                style={{ background: '#F7F7FA', border: 'none' }}
                onChange={() => {
                  setCheck(1 - check)
                }}
                checked={!!check}
              />
              <span></span>
            </label>
          </span>
        </div>
      </div>
    </Modal.Body>}

    {step == 2 && <Modal.Body className="overlay overlay-block cursor-default py-4 px-2">
      <div className="d-flex">
        <div className="brand-logo px-4" style={{ borderRight: "1px solid #DDDDDD" }}>
          <img alt="logo" style={{ height: 35 }} src={toAbsoluteUrl("/media/logos/logo-dark.svg")} />
        </div>
        <div className="brand-logo px-4">
          <img alt="logo" className="py-2" style={{ height: 35 }} src={toAbsoluteUrl("/media/logos/meta.png")} />
        </div>
      </div>
      <div className="row mt-8 mx-0">
        <div className="col-7">
          <div className="p-3" style={{ borderRadius: "4px", border: "1px solid #DDDDDD" }}>
            <h6 className="mb-3">
              <FormattedMessage defaultMessage="Về thiết lập quyền" />
            </h6>
            <ul className="pl-4" style={{ listStyleType: "disc" }}>
              <li>
                {formatMessage({ defaultMessage: "Tài khoản đăng nhập phải có" })} &nbsp;
                <strong> {formatMessage({ defaultMessage: "quyền quản trị viên" })}</strong>&nbsp;
                {formatMessage({ defaultMessage: "hoặc" })}&nbsp;
                <strong> {formatMessage({ defaultMessage: "biên tập viên" })}</strong>&nbsp;
                {formatMessage({ defaultMessage: "của trang cần kết nối" })}
              </li>
              <li>
                {formatMessage({ defaultMessage: "Khi kết nối cần lưu ý" })}&nbsp;
                <strong> {formatMessage({ defaultMessage: "cấp quyền page" })}</strong>&nbsp;
                {formatMessage({ defaultMessage: "để đảm bảo vẫn có thể thao tác trên UpS" })}
              </li>
            </ul>
          </div>
          <div className="mt-4 p-3" style={{ borderRadius: "4px", border: "1px solid #DDDDDD" }}>
            <h6 className="mb-3">
              <FormattedMessage defaultMessage="Đồng nhất các thông tin sản phẩm" />
            </h6>
            <FormattedMessage defaultMessage="Khi tạo sản phẩm có nhiều phân loại cần đồng nhất các thông tin chung (ngành hàng, thuộc tính, thương hiệu)." />
            <span className="d-block mt-4 w-100 p-2 border-primary"
              style={{
                borderRadius: "4px",
                background: "rgba(255, 86, 41, 0.12)",
              }}>
              <span style={{ fontWeight: 600 }}> {formatMessage({ defaultMessage: "Lưu ý:" })}</span>&nbsp;
              {formatMessage({ defaultMessage: "Khi lấy về UpS thông tin chung sẽ hiển thị theo phân loại đầu tiên." })}
            </span>
          </div>
        </div>
        <div className="col-5 d-flex align-items-center"><img alt="logo" height={256} src={toAbsoluteUrl("/media/sample_meta_2x.png")} /></div>
      </div>
    </Modal.Body>}
    <Modal.Footer className="form px-4 py-2" style={{ justifyContent: 'end' }} >
      <div className="form-group">
        {step == 1 && <>
          <button
            type="button"
            onClick={() => {
              onHidePopupConnectFB()
            }}
            className="btn border-primary text-primary"
            style={{ width: 100 }}
          >
            <span className="font-weight-boldest"><FormattedMessage defaultMessage="HUỶ" /></span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStep(2)
            }}
            className="btn btn-primary ml-4"
            style={{ width: 100 }}
          >
            <span className="font-weight-boldest"><FormattedMessage defaultMessage="TIẾP TỤC" /></span>
          </button>
        </>
        }
        {step == 2 && <button
          type="button"
          disabled={countDown != 0}
          onClick={() => {
            if (countDown == 0)
              onAddFacebook()
          }}
          className={`btn ${countDown != 0 ? "btn-dark" : "btn-primary"}`}
          style={{ width: 150 }}
        >
          <span className="font-weight-boldest"><FormattedMessage defaultMessage="TIẾP TỤC" />{countDown != 0 ? `(${countDown})` : ""}</span>
        </button>}
      </div>
    </Modal.Footer>
  </Modal> : <></>
}

export const ModalConnectHaravan = ({
  connectHaravan,
  setConnectHaravan,
  logo_asset_url_haravan,
  authorize,
}) => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const [countDown, setCountDown] = useState(COUNT_DOWN);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (countDown > 0) {
      const timer = setTimeout(() => {
        setCountDown(countDown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [countDown]);

  const onHidePopupConnectHaravan = () => {
    setConnectHaravan('');
    setCountDown(COUNT_DOWN);
  };

  const onAddHaravan = async () => {
    try {
      setLoading(true);
      const { data } = await authorize({
        variables: { connector_channel_code: connectHaravan },
      });
      const url = data?.scSaleAuthorizationUrl?.authorization_url;
      if (url) {
        window.location.replace(url);
      } else {
        addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra, vui lòng thử lại!' }), { appearance: 'error' });
      }
    } catch (error) {
      addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra, vui lòng thử lại!' }), { appearance: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return !!connectHaravan ? (
    <Modal
      show={!!connectHaravan}
      onHide={onHidePopupConnectHaravan}
      aria-labelledby="example-modal-sizes-title-lg"
      centered
      size="md"
      dialogClassName={"w-650px max-w-650px"}
    >
      <Modal.Header className="px-4 py-4">
        <h5>
          <FormattedMessage defaultMessage="Một số lưu ý khi kết nối Haravan" />
        </h5>
        <div className="cursor-pointer" onClick={onHidePopupConnectHaravan}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            fill="currentColor"
            className="bi bi-x"
            viewBox="0 0 16 16"
          >
            <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
          </svg>
        </div>
      </Modal.Header>

      <Modal.Body className="overlay overlay-block cursor-default py-4 px-2">
        <div className="d-flex">
          <div className="brand-logo px-4" style={{ borderRight: "1px solid #DDDDDD" }}>
            <img alt="logo" style={{ height: 35 }} src={toAbsoluteUrl("/media/logos/logo-dark.svg")} />
          </div>
          <div className="brand-logo px-4">
            <img alt="logo" style={{ height: 37 }} src={logo_asset_url_haravan} />
          </div>
        </div>

        <div className="px-4 py-5 mt-8 mx-4" style={{ borderRadius: "4px", border: "1px solid #DDDDDD" }}>
          <h6 className="mb-3 d-flex justify-items-center">
            <div className="mr-3"><WarningIcon /></div>
            <FormattedMessage defaultMessage="Lưu ý khi kết nối Haravan" />
          </h6>
          <ul className="pl-4" style={{ listStyleType: "disc" }}>
            <li>
              {formatMessage({ defaultMessage: "Hệ thống" })}{" "}
              <strong>{formatMessage({ defaultMessage: "chỉ hỗ trợ chính xác" })}</strong>{" "}
              {formatMessage({ defaultMessage: "đơn hàng" })}{" "}
              <strong>{formatMessage({ defaultMessage: "thanh toán toàn phần." })}</strong>
            </li>
            <li>
              {formatMessage({ defaultMessage: "Đơn hàng" })}{" "}
              <strong>{formatMessage({ defaultMessage: "thanh toán một phần" })}</strong>{" "}
              {formatMessage({
                defaultMessage:
                  "vui lòng kiểm tra và xử lý trực tiếp các đơn hàng thanh toán một phần trên UpS.",
              })}
            </li>
          </ul>
        </div>
      </Modal.Body>

      <Modal.Footer className="form px-4 py-2" style={{ justifyContent: "end" }}>
        <div className="form-group">
          <button
            type="button"
            disabled={countDown !== 0 || loading}
            onClick={() => {
              if (countDown === 0) onAddHaravan();
            }}
            className={`btn ${countDown !== 0 || loading ? "btn-dark" : "btn-primary"}`}
            style={{ width: 150 }}
          >
            <span className="font-weight-boldest">
              <FormattedMessage defaultMessage="TIẾP TỤC" />
              {countDown !== 0 ? ` (${countDown})` : ""}
            </span>
          </button>
        </div>
      </Modal.Footer>
    </Modal>
  ) : (
    <></>
  );
};

export default ChannelsAddDialog;

const QuestionIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-question-circle-fill" viewBox="0 0 16 16">
  <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M5.496 6.033h.825c.138 0 .248-.113.266-.25.09-.656.54-1.134 1.342-1.134.686 0 1.314.343 1.314 1.168 0 .635-.374.927-.965 1.371-.673.489-1.206 1.06-1.168 1.987l.003.217a.25.25 0 0 0 .25.246h.811a.25.25 0 0 0 .25-.25v-.105c0-.718.273-.927 1.01-1.486.609-.463 1.244-.977 1.244-2.056 0-1.511-1.276-2.241-2.673-2.241-1.267 0-2.655.59-2.75 2.286a.237.237 0 0 0 .241.247m2.325 6.443c.61 0 1.029-.394 1.029-.927 0-.552-.42-.94-1.029-.94-.584 0-1.009.388-1.009.94 0 .533.425.927 1.01.927z" />
</svg>

const WarningIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="18" height="18" fill="#f0b82e">
  <path d="M320 64C334.7 64 348.2 72.1 355.2 85L571.2 485C577.9 497.4 577.6 512.4 570.4 524.5C563.2 536.6 550.1 544 536 544L104 544C89.9 544 76.8 536.6 69.6 524.5C62.4 512.4 62.1 497.4 68.8 485L284.8 85C291.8 72.1 305.3 64 320 64zM320 416C302.3 416 288 430.3 288 448C288 465.7 302.3 480 320 480C337.7 480 352 465.7 352 448C352 430.3 337.7 416 320 416zM320 224C301.8 224 287.3 239.5 288.6 257.7L296 361.7C296.9 374.2 307.4 384 319.9 384C332.5 384 342.9 374.3 343.8 361.7L351.2 257.7C352.5 239.5 338.1 224 319.8 224z" />
</svg>