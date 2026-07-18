import { useNavigate, useParams } from 'react-router-dom';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import type { Invoice } from '@/types';
import { formatDate, formatMoney } from '@/utils/format';
import { StatusBadge } from '@/components/common/status-badge';
import { useInvoice } from '../api/use-invoices';

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between', py: 0.75 }}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography sx={{ fontWeight: 500 }}>{value}</Typography>
    </Stack>
  );
}

function SummaryRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between', py: 0.5 }}>
      <Typography color={strong ? 'text.primary' : 'text.secondary'}>
        {label}
      </Typography>
      <Typography sx={{ fontWeight: strong ? 700 : 500 }}>{value}</Typography>
    </Stack>
  );
}

function InvoiceDetail({ invoice }: { invoice: Invoice }) {
  const item = invoice.items[0];
  return (
    <Stack spacing={3}>
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h1">{invoice.invoiceNumber}</Typography>
          {invoice.invoiceReference ? (
            <Typography color="text.secondary">
              Ref: {invoice.invoiceReference}
            </Typography>
          ) : null}
        </Stack>
        <StatusBadge status={invoice.status} />
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        }}
      >
        <Card>
          <CardContent>
            <Typography variant="h2" sx={{ mb: 2 }}>
              Invoice
            </Typography>
            <DetailRow
              label="Invoice Date"
              value={formatDate(invoice.invoiceDate)}
            />
            <DetailRow label="Due Date" value={formatDate(invoice.dueDate)} />
            <DetailRow label="Currency" value={invoice.currency} />
            {invoice.description ? (
              <DetailRow label="Description" value={invoice.description} />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h2" sx={{ mb: 2 }}>
              Customer
            </Typography>
            <DetailRow label="Name" value={invoice.customer.fullname} />
            <DetailRow label="Email" value={invoice.customer.email} />
            {invoice.customer.mobileNumber ? (
              <DetailRow label="Mobile" value={invoice.customer.mobileNumber} />
            ) : null}
            {invoice.customer.address ? (
              <DetailRow label="Address" value={invoice.customer.address} />
            ) : null}
          </CardContent>
        </Card>
      </Box>

      <Card>
        <CardContent>
          <Typography variant="h2" sx={{ mb: 2 }}>
            Line Item
          </Typography>
          {item ? (
            <DetailRow
              label={`${item.name} (${item.quantity} × ${formatMoney(item.rate, invoice.currency)})`}
              value={formatMoney(item.quantity * item.rate, invoice.currency)}
            />
          ) : null}
          <Divider sx={{ my: 2 }} />
          <SummaryRow
            label="Subtotal"
            value={formatMoney(invoice.invoiceSubTotal, invoice.currency)}
          />
          <SummaryRow
            label="Tax"
            value={formatMoney(invoice.totalTax, invoice.currency)}
          />
          <SummaryRow
            label="Discount"
            value={formatMoney(invoice.totalDiscount, invoice.currency)}
          />
          <SummaryRow
            label="Total"
            value={formatMoney(invoice.totalAmount, invoice.currency)}
            strong
          />
          <SummaryRow
            label="Paid"
            value={formatMoney(invoice.totalPaid, invoice.currency)}
          />
          <SummaryRow
            label="Balance Due"
            value={formatMoney(invoice.balanceAmount, invoice.currency)}
            strong
          />
        </CardContent>
      </Card>
    </Stack>
  );
}

export function InvoiceDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useInvoice(id);

  return (
    <Stack spacing={3}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/invoices')}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to invoices
      </Button>

      {isLoading ? (
        <Stack spacing={2}>
          <Skeleton variant="rounded" height={80} />
          <Skeleton variant="rounded" height={200} />
        </Stack>
      ) : isError || !data ? (
        <Alert severity="error">Invoice not found.</Alert>
      ) : (
        <InvoiceDetail invoice={data} />
      )}
    </Stack>
  );
}
