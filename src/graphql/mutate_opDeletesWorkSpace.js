import gql from "graphql-tag";

export default gql`
	mutation opDeletesWorkSpace($ids: [Int]) {
		opDeletesWorkSpace(ids: $ids) {
			message
			success
		}
	}
`;