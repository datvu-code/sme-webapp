import React, { useCallback, useMemo, useState } from "react";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { DomainConnectionForm } from "./components/DomainConnectionForm";
import { DnsRecordsTable } from "./components/DnsRecordsTable";
import { DomainCheckStatus } from "./components/DomainCheckStatus";


const WebsiteDomainPage = () => {
  const [domain, setDomain] = useState("mybrand.com");

  const records = useMemo(
    () => [
      { type: "A", host: "@", value: "123.456.78.9" },
      { type: "A", host: "WwW", value: "123.456.78.9" },
    ],
    []
  );

  const handleCopy = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      // ignore
    }
  }, []);

  const handleCheck = useCallback(() => {
    // TODO: gọi API check domain
    // eslint-disable-next-line no-console
    console.log("Check domain:", domain);
  }, [domain]);

  return (
    <>
      <Card>
        <CardBody style={{ padding: 24 }}>
          <div className="d-flex justify-content-between align-items-center">
            <div style={{ fontSize: 18, fontWeight: 600, color: "#072835" }}>
              Cấu hình kết nối tên miền
            </div>
            <a href="#" style={{ fontSize: 13, fontWeight: 600 }}>
              Xem hướng dẫn
            </a>
          </div>
          <hr />

          <div className="row" style={{ margin: 0 }}>
            <div className="col-lg-4" style={{ paddingLeft: 0 }}>
              <DomainConnectionForm
                value={domain}
                onChange={setDomain}
                onSubmit={handleCheck}
              />
            </div>
            <div className="col-lg-8" style={{ paddingRight: 0 }}>
              <DnsRecordsTable records={records} onCopy={handleCopy} />
              <DomainCheckStatus />
            </div>
          </div>
        </CardBody>
      </Card>
    </>
  );
};

export default WebsiteDomainPage;
