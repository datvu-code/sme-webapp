import React, { Fragment, useLayoutEffect, useState } from 'react'
import { Helmet } from 'react-helmet'
import { useIntl } from 'react-intl';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import queryString from 'querystring';
import { AdsDetailFilter } from './components';
import { useAdsSummarySelection } from '../hooks';
import { Card, CardBody } from '../../../../_metronic/_partials/controls';
import { AdsDualAxisLineChart } from '../PageList/components/AdsDualAxisLineChart';
import { AdsOverviewMetricsDetail } from './components/AdsOverviewMetricsDetail';
import AdsDetailTable from './components/AdsDetailTable';
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import dayjs from 'dayjs';
import { formatNumberToCurrency } from '../../../../utils';
import { SECONDARY_STATUS_MAP, CAMPAIGN_TYPE } from '../PageList/constant/constant';
import { useSubheader } from '../../../../_metronic/layout';
import { InfoIcon } from '../icons';
import { ArrowLeft } from '../icons/arrow-left';
import { CloseIcon } from '../icons/CloseIcon';
import { ADS_ROUTES } from '../../../../_metronic/layout/components/aside/routes';
import useDetailCampaign from '../hooks/useDetailCampaign';

const DetailCampaignPage = () => {
  const { formatMessage } = useIntl();
  const history = useHistory();
  const location = useLocation();
  const { id } = useParams();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { setBreadcrumbs } = useSubheader()

  const titleCrumb = formatMessage({ defaultMessage: "Chi tiết chiến dịch" });
  const objectiveType = params?.objective_type;

  const {
    selectedMeasure1,
    selectedMeasure2,
    handleToggleMeasure,
  } = useAdsSummarySelection();

  // Use the custom hook
  const {
    campaignInfo,
    name,
    roas_value,
    budget,
    t_schedule_start_time,
    secondary_status,
    ref_id,
    loadingCampaign,
    filteredMeasures,
    chartData,
    // selectedMeasures,
  } = useDetailCampaign(id, objectiveType);

  const color = SECONDARY_STATUS_MAP.find(
    item => item.value == secondary_status
  )?.color;

  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: titleCrumb,
      },
    ])
  }, []);

  const [isDescriptionOpen, setIsDescriptionOpen] = useState(true);

  return (
    <>
      <Helmet
        titleTemplate={titleCrumb + " - UpS"}
        defaultTitle={titleCrumb + " - UpS"}
      >
        <meta name="description" content={titleCrumb + " - UpS"} />
      </Helmet>
      <Fragment>
        <div style={{
          position: 'sticky',
          top: 36,
          zIndex: 10,
          paddingTop: 8,
          paddingBottom: 8
        }}>
          <Card>
            <CardBody>
              {!loadingCampaign && campaignInfo && (
                <div>
                  <div className='d-flex align-items-center mb-4'>
                    <div
                      role="button"
                      tabIndex={0}
                      className="d-flex align-items-center justify-content-center mr-2"
                      style={{ cursor: 'pointer', color: '#343434' }}
                      onClick={() => history.push(ADS_ROUTES.LIST)}
                    >
                      <ArrowLeft style={{ width: 22, height: 22 }} />
                    </div>
                    <span className='mr-3' style={{ fontSize: 22, fontWeight: 600, color: '#343434', textAlign: 'center' }}>{name}</span>
                    {secondary_status != null && (
                      <span
                        style={{ backgroundColor: `${color}23`, color: color, border: `1px solid ${color}`, borderRadius: 16, padding: '2px 8px', fontSize: 9 }}>
                        {SECONDARY_STATUS_MAP.find(item => item?.value == secondary_status)?.label}
                      </span>
                    )}
                  </div>
                  <div
                    className="d-flex align-items-center gap-2"
                    style={{ gap: 30, fontSize: 14, color: '#0000008c' }}
                  >
                    <span>
                      {formatMessage({ defaultMessage: "ID Chiến dịch" })}:{' '}
                      <span style={{ color: '#000', fontWeight: 500 }}>{ref_id}</span>
                    </span>

                    {roas_value != null && (
                      <span>
                        {formatMessage({ defaultMessage: "ROI mục tiêu" })}:{' '}
                        <span style={{ color: '#000', fontWeight: 500 }}>{roas_value}</span>
                      </span>
                    )}

                    {(() => {
                      const formatDate = (date) => dayjs(date).format('DD/MM/YYYY HH:mm:ss');
                      if (!t_schedule_start_time) {
                        return <span>--</span>;
                      }
                      const content = `${formatDate(t_schedule_start_time)}`;
                      return (
                        <span>
                          {formatMessage({ defaultMessage: 'Thời gian theo lịch' })}:{' '}
                          <span style={{ color: '#000', fontWeight: 500 }}>
                            {content}
                          </span>
                        </span>
                      );
                    })()}

                    {budget != null && (
                      <span>
                        {formatMessage({ defaultMessage: "Ngân sách chiến dịch" })}:{' '}
                        <span style={{ color: '#000', fontWeight: 500 }}>
                          {formatNumberToCurrency(budget)} VNĐ
                        </span>
                      </span>
                    )}
                  </div>

                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {objectiveType == CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT && isDescriptionOpen && (
          <div className='mb-8 d-flex align-items-start justify-content-between' style={{
            fontSize: 14,
            backgroundColor: '#3699ff3b',
            padding: 10,
            borderRadius: 8,
            border: '1px solid #3699ff',
            gap: 10
          }}>
            <div className='d-flex align-items-center gap-2' style={{ gap: 10 }}>
              <InfoIcon />
              <div>
                {formatMessage({ defaultMessage: 'Việc không đưa các bài đăng affiliate vào chiến dịch của bạn sẽ làm giảm tổng số nội dung quảng cáo có sẵn, điều này có thể hạn chế hiệu suất quảng cáo của bạn. Bổ sung bài đăng affiliate' })}
              </div>
            </div>
            <div role='button' onClick={() => setIsDescriptionOpen(false)} style={{ cursor: 'pointer' }}>
              <CloseIcon />
            </div>
          </div>
        )}

        <Card>
          <CardBody>
            <AdsDetailFilter />
          </CardBody>
        </Card>

        <LoadingDialog show={loadingCampaign} />
        <Card>
          <CardBody>
            <AdsOverviewMetricsDetail
              measures={filteredMeasures}
              selectedMeasure1={selectedMeasure1}
              selectedMeasure2={selectedMeasure2}
              onToggleMeasure={handleToggleMeasure}
              // slidesPerView={selectedMeasures?.length || 0}
            />

            <div style={{ marginTop: 16 }}>
              <AdsDualAxisLineChart
                measuresConfig={filteredMeasures}
                selectedMeasure1={selectedMeasure1}
                selectedMeasure2={selectedMeasure2}
                dataChart={chartData}
              />
            </div>
          </CardBody>
        </Card>
        {objectiveType == CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT && (
          <div className='mx-3 mb-8'>
            <p style={{ fontSize: 16, fontWeight: 600, color: '#343434' }}>{formatMessage({ defaultMessage: 'Báo cáo sản phẩm và mẫu quảng cáo' })}</p>
            <p style={{ fontSize: 14, color: '#666' }}>{formatMessage({ defaultMessage: 'Xem nội dung sáng tạo để nắm được dữ liệu hiệu suất của video và hình ảnh trong quảng cáo giới thiệu từng sản phẩm thuộc chiến dịch này. Dữ liệu về nội dung sáng tạo ở cấp độ video sẽ có sau 27/09/2024.' })}</p>
            <p style={{ fontSize: 14, color: '#666' }}>{formatMessage({ defaultMessage: 'Xem nội dung sáng tạo để biết dữ liệu hiệu suất của video và hình ảnh trong các quảng cáo giới thiệu từng sản phẩm thuộc kế hoạch quảng cáo này. Nếu bạn kích hoạt lại kế hoạch quảng cáo đã kết thúc hơn 30 ngày trước, trạng thái kích hoạt lại sẽ xuất hiện trong vòng 20 phút.' })}</p>
          </div>
        )}

        {objectiveType == CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE && (
          <div className='mx-3 mb-8'>
            <p style={{ fontSize: 16, fontWeight: 600, color: '#343434' }}>{formatMessage({ defaultMessage: 'Báo cáo LIVE' })}</p>
            <p style={{ fontSize: 14, color: '#666' }}>{formatMessage({ defaultMessage: 'Xem dữ liệu cho từng phiên phát trực tiếp trong chiến dịch của bạn' })}</p>
            <p style={{ fontSize: 14, color: '#666' }}>{formatMessage({ defaultMessage: 'Xem nội dung sáng tạo để biết dữ liệu hiệu suất của video và hình ảnh trong các quảng cáo giới thiệu từng sản phẩm thuộc kế hoạch quảng cáo này. Nếu bạn kích hoạt lại kế hoạch quảng cáo đã kết thúc hơn 30 ngày trước, trạng thái kích hoạt lại sẽ xuất hiện trong vòng 20 phút.' })}</p>
          </div>
        )}
        <AdsDetailTable objective_type={objectiveType} id={id} />
      </Fragment>
    </>
  )
}

export default DetailCampaignPage