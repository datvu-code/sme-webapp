import gql from "graphql-tag";

export default gql`
	query opGetListFeature {
		opGetListFeature {
			message
			success
			onboard_status {
				is_collected
				is_ignored_onboard
				last_feature_id
			}
			data {
				action_tilte
				description
				id
				sort_order
				status
				thumbnail_url
				title
				op_o_feature_screen {
					action_title
					action_url
					description
					event_code
					error_message
					id
					op_o_screen_id
					sort_order
					status
					tiltle
				}
			}
		}
	}
`;
