import gql from "graphql-tag";

export default gql`
	query opGetInforOnboard {
		opGetInforOnboard {
			data
			message
			success
		}
	}
`;
