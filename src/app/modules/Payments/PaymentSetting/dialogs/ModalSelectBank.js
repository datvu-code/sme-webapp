import React, { memo, useEffect, useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import Select from "react-select";
import { useQuery } from "@apollo/client";
import query_pAllPortal from "../../../../../graphql/query_pAllPortal";
import query_pListBank from "../../../../../graphql/query_pListBank";
import PaginationModal from "../../../../../components/PaginationModal";

const ModalSelectBank = ({ onHide, isShow, onChoose }) => {
	const { formatMessage } = useIntl();
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)

    const {data, loading} = useQuery(query_pListBank, {
        variables: {
            search: search
        },
        fetchPolicy: 'cache-and-network'
    })
    const totalRecord = data?.pListBank?.data?.length || 0;
    const totalPage = Math.ceil(data?.pListBank?.data?.length / 5);
	return (
		<Modal show={isShow} aria-labelledby="example-modal-sizes-title-sm" dialogClassName="modal-show-connect-product" centered onHide={onHide} backdrop={true} size="lg">
			<Modal.Header closeButton={true}>
				<Modal.Title>{formatMessage({ defaultMessage: "Thêm ngân hàng liên kết" })}</Modal.Title>
			</Modal.Header>
			<Modal.Body className="overlay overlay-block cursor-default">
				<div className="row mb-4 mt-4 input-icon">
                    <input
                        type="text"
                        className="form-control"
                        placeholder={formatMessage({ defaultMessage: "Tìm kiếm tên ngân hàng" })}
                        style={{ height: 40 }}
                        value={search || ""}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            if(page != 1) {
                                setPage(1)
                            }
                        }}
                    />
                    <span>
                        <i className="flaticon2-search-1 icon-md ml-6" style={{ position: "absolute", top: 20 }}></i>
                    </span>
				</div>
                <div>
                    {data?.pListBank?.data?.slice(5 * (page - 1), 5 + 5 * (page - 1))?.map(bank => {
                        return <div className="row justify-content-between mt-4" style={{borderBottom: '1px solid #d9d9d9', paddingBottom: 5}}>
                            <div className="fs-14">
                                <span className="ml-2">
                                    <img src={bank?.logo} style={{ height: 30, objectFit: "contain" }} />
                                    <span className="ml-1">{bank?.name}</span>
                                </span>
                            </div>
                            <div>
                                <button
                                    type="button"
                                    onClick={() => {onChoose({
                                        id: bank?.id,
                                        name: bank?.name,
                                        logo: bank?.logo,
                                    })}}
                                    className="btn btn-primary btn-elevate"
                                >
                                    {formatMessage({defaultMessage:"Thêm"})}
                                </button>
                            </div>
                        </div>
                    })}
                </div>
                <PaginationModal
                    page={page}
                    totalPage={totalPage}
                    limit={5}
                    totalRecord={totalRecord}
                    count={data?.pListBank?.data?.slice(5 * (page - 1), 5 + 5 * (page - 1))?.length}
                    onPanigate={(page) => setPage(page)}
                    emptyTitle={formatMessage({ defaultMessage: 'Chưa có ngân hàng' })}
                />
			</Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <button
                    type="button"
                    onClick={onHide}
                    className="btn btn-primary btn-elevate"
                >
                    {formatMessage({defaultMessage:"Đóng"})}
                </button>
                
            </Modal.Footer>
		</Modal>
	);
};

export default memo(ModalSelectBank);
