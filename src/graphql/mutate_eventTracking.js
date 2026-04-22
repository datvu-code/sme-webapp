import gql from "graphql-tag";

export default gql`
	mutation eventTracking($function: String!, $payload: String!) {
		eventTracking(payload: { function: $function, payload: $payload }) {
			message
			success
		}
	}
`;