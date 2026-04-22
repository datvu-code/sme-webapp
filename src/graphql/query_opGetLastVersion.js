import gql from "graphql-tag";

export default gql`
    query opGetLastVersion {
        opGetLastVersion {
            data {
                end_at
                id
                start_at
                status
                title
                contents {
                    content
                    id
                    op_version_id
                    title
                }
            }
            message
            success
        }
    }
`;
