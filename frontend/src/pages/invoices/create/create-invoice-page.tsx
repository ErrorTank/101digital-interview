import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import type { CreateInvoicePayload } from '@/types';
import { FormTextField } from '@/components/form/text-field';
import { getApiErrorMessage } from '@/lib/api-client';
import { useCreateInvoice } from '../api/use-invoices';
import {
  createInvoiceSchema,
  type CreateInvoiceFormValues,
} from './create-invoice-schema';

const CURRENCIES = ['AUD', 'USD', 'GBP', 'EUR', 'SGD'];

function SectionTitle({ children }: { children: string }) {
  return (
    <Typography variant="h2" sx={{ mb: 2 }}>
      {children}
    </Typography>
  );
}

export function CreateInvoicePage() {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const createInvoice = useCreateInvoice();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateInvoiceFormValues>({
    resolver: zodResolver(createInvoiceSchema),
    defaultValues: {
      invoiceNumber: '',
      invoiceReference: '',
      invoiceDate: '',
      dueDate: '',
      currency: 'AUD',
      description: '',
      customer: { fullname: '', email: '', mobileNumber: '', address: '' },
      item: { name: '', quantity: 1, rate: 0 },
      taxPercent: 10,
      discount: 0,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const payload: CreateInvoicePayload = {
      invoiceNumber: values.invoiceNumber,
      invoiceReference: values.invoiceReference || undefined,
      invoiceDate: values.invoiceDate,
      dueDate: values.dueDate,
      currency: values.currency,
      description: values.description || undefined,
      customer: {
        fullname: values.customer.fullname,
        email: values.customer.email,
        mobileNumber: values.customer.mobileNumber || undefined,
        address: values.customer.address || undefined,
      },
      item: {
        name: values.item.name,
        quantity: Number(values.item.quantity),
        rate: Number(values.item.rate),
      },
      taxPercent: Number(values.taxPercent),
      discount: Number(values.discount),
    };

    try {
      await createInvoice.mutateAsync(payload);
      enqueueSnackbar('Invoice created successfully', { variant: 'success' });
      navigate('/invoices');
    } catch (error) {
      setError('root', { message: getApiErrorMessage(error) });
    }
  });

  return (
    <Stack spacing={3}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/invoices')}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to invoices
      </Button>

      <Typography variant="h1">New Invoice</Typography>

      <form onSubmit={onSubmit} noValidate>
        <Stack spacing={3}>
          {errors.root ? (
            <Alert severity="error">{errors.root.message}</Alert>
          ) : null}

          <Card>
            <CardContent>
              <SectionTitle>Invoice</SectionTitle>
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                }}
              >
                <FormTextField
                  control={control}
                  name="invoiceNumber"
                  label="Invoice Number"
                />
                <FormTextField
                  control={control}
                  name="invoiceReference"
                  label="Reference (optional)"
                />
                <FormTextField
                  control={control}
                  name="invoiceDate"
                  label="Invoice Date"
                  type="date"
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <FormTextField
                  control={control}
                  name="dueDate"
                  label="Due Date"
                  type="date"
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <FormTextField
                  control={control}
                  name="currency"
                  label="Currency"
                  select
                >
                  {CURRENCIES.map((currency) => (
                    <MenuItem key={currency} value={currency}>
                      {currency}
                    </MenuItem>
                  ))}
                </FormTextField>
                <FormTextField
                  control={control}
                  name="description"
                  label="Description (optional)"
                />
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <SectionTitle>Customer</SectionTitle>
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                }}
              >
                <FormTextField
                  control={control}
                  name="customer.fullname"
                  label="Customer Name"
                />
                <FormTextField
                  control={control}
                  name="customer.email"
                  label="Customer Email"
                  type="email"
                />
                <FormTextField
                  control={control}
                  name="customer.mobileNumber"
                  label="Mobile (optional)"
                />
                <FormTextField
                  control={control}
                  name="customer.address"
                  label="Address (optional)"
                />
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <SectionTitle>Line Item</SectionTitle>
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr' },
                }}
              >
                <FormTextField
                  control={control}
                  name="item.name"
                  label="Item Name"
                />
                <FormTextField
                  control={control}
                  name="item.quantity"
                  label="Quantity"
                  type="number"
                />
                <FormTextField
                  control={control}
                  name="item.rate"
                  label="Rate"
                  type="number"
                />
              </Box>
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  mt: 2,
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                }}
              >
                <FormTextField
                  control={control}
                  name="taxPercent"
                  label="Tax (%)"
                  type="number"
                />
                <FormTextField
                  control={control}
                  name="discount"
                  label="Discount"
                  type="number"
                />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Totals are calculated by the server on save.
              </Typography>
            </CardContent>
          </Card>

          <Stack
            direction="row"
            spacing={2}
            sx={{ justifyContent: 'flex-end' }}
          >
            <Button onClick={() => navigate('/invoices')}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create Invoice'}
            </Button>
          </Stack>
        </Stack>
      </form>
    </Stack>
  );
}
