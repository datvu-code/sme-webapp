import gql from 'graphql-tag';

export default gql`    
query cfGetTemplateExport($type: Int!, $status: Int) {
    cfGetTemplateExport(type: $type, status: $status){ 
        id
        name
  }
}
`;