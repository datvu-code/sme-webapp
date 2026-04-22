import gql from "graphql-tag";

export default gql`
	mutation opUpdateLastFeatureOnboard($last_feature_id: Int!) {
		opUpdateLastFeatureOnboard(last_feature_id: $last_feature_id) {
			message
			success
		}
	}
`;
