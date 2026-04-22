import gql from 'graphql-tag';

export default gql`
    query scheduledFrameCount($frame_id: Int!) {
        scheduledFrameCount(frame_id: $frame_id) {
            frame_id
            total_scheduled
        }
    }
`;
