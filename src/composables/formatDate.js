export const formatDate = (value) => (value ? new Date(value.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB') : '-')
