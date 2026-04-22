import gql from "graphql-tag";

export default gql`
	query opGetListStepByScreen($op_o_screen_id: Int!) {
		opGetListStepByScreen(op_o_screen_id: $op_o_screen_id) {
			message
			success
			data {
				action_tilte
				description
				disable_button_next_action
				element_id
				id
				step
				title
				tool_tip_float
			}
		}
	}
`;
