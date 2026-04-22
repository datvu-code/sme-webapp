import gql from "graphql-tag";

export default gql`
	query OpAllWidget {
		opAllWidget {
			success
			message
			data {
				id
				name
				description
				group_id
				source_id
				config
				created_at
				updated_at
				groupWidget {
					id
					name
					description
				}
				widgetFilters {
					id
					name
					code
					type
					position
					status
					values
					filter_id
					filter {
						id
						position
						name
						code
						type
						source
						values
						created_at
						updated_at
					}
				}
				widgetTypes {
					id
					widget_type
					config
					created_at
					updated_at
				}
			}
		}
	}
`;
