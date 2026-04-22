import gql from "graphql-tag";

export default gql`
	mutation opUpsertWorkspace($input: OpUpsertWorkSpaceInput!, $user_id: String) {
		opUpsertWorkspace(input: $input, user_id: $user_id) {
			message
			success
		}
	}
`;
