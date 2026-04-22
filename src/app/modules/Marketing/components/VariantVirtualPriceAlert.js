import { memo, useState, useEffect } from 'react';
import { Alert } from 'react-bootstrap';

function VariantVirtualPriceAlert({ variantsPriceChanged }) {
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    setShowAlert(variantsPriceChanged?.length > 0);
  }, [variantsPriceChanged?.length]);

  return (
    <>
      {showAlert && (
        <div className="mb-4 ml-4">
          <Alert
            variant=""
            style={{ backgroundColor: '#fef7e2', borderColor: '#fdf3d5' }}
            onClose={() => setShowAlert(false)}
            dismissible
          >
            <p style={{ color: "#7f7f7b", fontWeight: "500" }}>
              <b>{variantsPriceChanged?.length}</b> phân loại hàng đã tăng giá gốc trong 7 ngày qua. Hành động này vi phạm. <a href="https://banhang.shopee.vn/edu/article/2310" target="_blank" style={{ textDecoration: 'underline' }}>Quy định Giá Ảo</a> của Shopee và có thể bị tính điểm phạt Sao Quả Tạ.
            </p>
          </Alert>
        </div>
      )}
    </>
  );
}

export default memo(VariantVirtualPriceAlert);
