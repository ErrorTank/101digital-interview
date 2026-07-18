import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

interface Props {
  to: string;
  label: string;
}

export function BackButton({ to, label }: Props) {
  const navigate = useNavigate();
  return (
    <Button
      startIcon={<ArrowBackIcon />}
      onClick={() => navigate(to)}
      sx={{ alignSelf: 'flex-start' }}
    >
      {label}
    </Button>
  );
}
