import React from "react";
import { useIntl } from "react-intl";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { Collapse } from "../../components/Collapse";
import styles from "../styles/EditCampaignPage.module.css";
import { TickIcon } from "../../icons";
const tips = [
  {
    title: "Sử dụng tự động chọn",
    desc:
      "Tự động tối ưu hóa kế hoạch quảng cáo bằng những video có hiệu suất tốt nhất để tăng số lượng video có thể sử dụng cho quảng cáo của bạn.",
  },
  {
    title: "Bổ sung bài đăng liên kết",
    desc:
      "Bật bài đăng liên kết để cho phép sử dụng các bài đăng TikTok được tạo bởi đối tác liên kết trong quảng cáo.",
  },
  {
    title: "Ủy quyền tất cả tài khoản",
    desc:
      "Ủy quyền nhiều tài khoản TikTok hơn, bao gồm cả tài khoản tiếp thị, để tăng số lượng video có sẵn cho quảng cáo của bạn.",
  },
];

const AdTemplateSection = () => {
  const { formatMessage } = useIntl();

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Mẫu quảng cáo" })}
        </p>

        <div className={styles.subText} style={{ margin: "16px 0" }}>
          {formatMessage({
            defaultMessage:
              "Tự động chọn nội dung sáng tạo quảng cáo sẽ tối ưu hóa hiệu suất chiến dịch của bạn bằng cách sử dụng các bài đăng và hình ảnh có sẵn tốt nhất giới thiệu sản phẩm của bạn. Nội dung sáng tạo của bạn sẽ xuất hiện ở định dạng video, quay vòng và thẻ sản phẩm. Quản lý nội dung sáng tạo để xem, thêm hoặc chọn thủ công các bài đăng để quảng bá sản phẩm của bạn.",
          })}
        </div>

        <div style={{ marginBottom: "16px" }}>
          <p style={{ fontSize: 14, color: "#000" }}>
            {formatMessage({
              defaultMessage:
                "Nội dung sáng tạo được chọn tự động bao gồm tất cả các bài đăng TikTok khả dụng",
            })}
          </p>
          <p className={styles.subText}>
            {formatMessage({
              defaultMessage:
                "Để bật tính năng chọn tự động hoặc để tăng tốc thử nghiệm cho video mới, hãy chuyển đến phần quản lý nội dung sáng tạo",
            })}
          </p>
        </div>

        <Collapse header="Đã hoàn thành 3/3 biện pháp tốt nhất dành cho nội dung sáng tạo">
          {tips.map((tip) => (
            <>
              <div key={tip.title} className={styles.tipItem}>
                <TickIcon className={styles.tipIcon} />
                <div>
                  <div className={styles.tipTitle}>{tip.title}</div>
                  <div className={styles.tipDesc}>{tip.desc}</div>
                </div>
              </div>
            </>
          ))}
        </Collapse>
      </CardBody>
    </Card>
  );
};

export { AdTemplateSection };
