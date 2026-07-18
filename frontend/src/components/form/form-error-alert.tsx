import Alert from '@mui/material/Alert';

export function FormErrorAlert({ message }: { message?: string }) {
  if (!message) return null;
  return <Alert severity="error">{message}</Alert>;
}
