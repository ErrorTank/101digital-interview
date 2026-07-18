import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { FormTextField } from '@/components/form/text-field';
import { FormErrorAlert } from '@/components/form/form-error-alert';
import { getApiErrorMessage } from '@/lib/api-client';
import { getRedirectFrom } from '@/lib/redirect-location';
import { useAuth } from '@/hooks/use-auth';
import { loginSchema, type LoginFormValues } from './login-schema';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const from = getRedirectFrom(location);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (error) {
      setError('root', { message: getApiErrorMessage(error) });
    }
  });

  return (
    <Box
      sx={{
        minHeight: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 400 }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={1} sx={{ mb: 3 }}>
            <Typography variant="h1" color="primary.main">
              SimpleInvoice
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to manage your invoices
            </Typography>
          </Stack>
          <form onSubmit={onSubmit} noValidate>
            <Stack spacing={2.5}>
              <FormErrorAlert message={errors.root?.message} />
              <FormTextField
                control={control}
                name="email"
                label="Email"
                type="email"
                autoComplete="email"
                autoFocus
              />
              <FormTextField
                control={control}
                name="password"
                label="Password"
                type="password"
                autoComplete="current-password"
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
