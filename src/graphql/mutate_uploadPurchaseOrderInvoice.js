import gql from "graphql-tag";

export default gql`
	mutation uploadPurchaseOrderInvoice($files: [PurchaseOrderInvoiceFileInput!]!, $purchaseOrderId: Int!) {
		uploadPurchaseOrderInvoice(data: { files: $files, purchaseOrderId: $purchaseOrderId }) {
			message
			success
			totalUploaded
		}
	}
`;
