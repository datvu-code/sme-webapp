import gql from "graphql-tag";

export default gql`
	mutation opUpdateCostAllocateType($cost_allocate_type: Int!) {
		opUpdateCostAllocateType(cost_allocate_type: $cost_allocate_type) {
			message
			success
		}
	}
`;
