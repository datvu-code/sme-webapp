import gql from "graphql-tag";

export default gql`
	mutation opCollectInforOnboard($payload: String, $is_collected: Int, $step: Int!) {
		opCollectInforOnboard(payload: $payload, step: $step, is_collected: $is_collected) {
			message
			success
		}
	}
`;
