import gql from "graphql-tag";

export default gql`
	mutation opCreateEventDone($event_code: String!) {
		opCreateEventDone(event_code: $event_code) {
			message
			status
			success
		}
	}
`;
