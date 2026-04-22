import gql from "graphql-tag";

export default gql`
	query opGetCostAllocateType {
		opGetCostAllocateType {
			cost_allocate_type
			message
			success
		}
	}
`;
