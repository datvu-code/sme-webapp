import gql from 'graphql-tag';

export default gql`
mutation coHandlePackageAfterPrepare($package_id: Int!) {
    coHandlePackageAfterPrepare(package_id: $package_id) {
        message
        success
    }
}
`;