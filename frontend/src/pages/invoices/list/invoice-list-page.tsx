import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import AddIcon from '@mui/icons-material/Add';
import {
  DataGrid,
  type GridColDef,
  type GridPaginationModel,
  type GridSortModel,
} from '@mui/x-data-grid';
import type { Invoice, InvoiceSortField, InvoiceStatus } from '@/types';
import { formatDate, formatMoney } from '@/utils/format';
import { useDebouncedSearch } from '@/hooks/use-debounced-search';
import { useSyncParamsToUrl } from '@/hooks/use-sync-params-to-url';
import { readInitialParams } from '@/hooks/use-search-params-state';
import { useObjectState } from '@/hooks/use-object-state';
import { StatusBadge } from '../components/status-badge';
import { useInvoicesList } from '../api/use-invoices';
import {
  INVOICE_STATUSES,
  parseInvoiceListParams,
  type InvoiceListState,
} from './invoice-list-params';

const STATUS_OPTIONS: (InvoiceStatus | 'All')[] = ['All', ...INVOICE_STATUSES];

const columns: GridColDef<Invoice>[] = [
  {
    field: 'invoiceNumber',
    headerName: 'Invoice #',
    flex: 1,
    minWidth: 140,
    sortable: false,
  },
  {
    field: 'customer',
    headerName: 'Customer',
    flex: 1,
    minWidth: 160,
    sortable: false,
    valueGetter: (_value, row) => row.customer.fullname,
  },
  {
    field: 'invoiceDate',
    headerName: 'Invoice Date',
    minWidth: 130,
    valueFormatter: (value: string) => formatDate(value),
  },
  {
    field: 'dueDate',
    headerName: 'Due Date',
    minWidth: 130,
    valueFormatter: (value: string) => formatDate(value),
  },
  {
    field: 'totalAmount',
    headerName: 'Total',
    minWidth: 130,
    align: 'right',
    headerAlign: 'right',
    renderCell: ({ row }) => formatMoney(row.totalAmount, row.currency),
  },
  {
    field: 'status',
    headerName: 'Status',
    minWidth: 120,
    sortable: false,
    renderCell: ({ row }) => <StatusBadge status={row.status} />,
  },
];

export function InvoiceListPage() {
  const navigate = useNavigate();

  const { state: filters, bulkUpdate } = useObjectState<InvoiceListState>({
    initialState: readInitialParams(parseInvoiceListParams),
  });
  useSyncParamsToUrl(filters);

  const patch = useCallback(
    (next: Partial<InvoiceListState>, resetPage = true) =>
      bulkUpdate({
        ...next,
        ...(resetPage && !('page' in next) ? { page: 1 } : {}),
      }),
    [bulkUpdate],
  );

  const commitKeyword = useCallback(
    (keyword: string) => patch({ keyword: keyword || undefined }),
    [patch],
  );
  const { input: searchInput, setInput: setSearchInput } = useDebouncedSearch({
    value: filters.keyword ?? '',
    onCommit: commitKeyword,
  });

  const { data, isLoading, isError } = useInvoicesList(filters);

  const paginationModel = useMemo<GridPaginationModel>(
    () => ({ page: filters.page - 1, pageSize: filters.pageSize }),
    [filters.page, filters.pageSize],
  );

  const sortModel = useMemo<GridSortModel>(
    () =>
      filters.sortBy
        ? [{ field: filters.sortBy, sort: filters.sortOrder ?? 'desc' }]
        : [],
    [filters.sortBy, filters.sortOrder],
  );

  return (
    <Stack spacing={3}>
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="h1">Invoices</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/invoices/new')}
        >
          New Invoice
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          label="Search"
          placeholder="Invoice number or customer name"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          sx={{ flexGrow: 1 }}
        />
        <TextField
          select
          label="Status"
          value={filters.status ?? 'All'}
          onChange={(event) =>
            patch({
              status:
                event.target.value === 'All'
                  ? undefined
                  : (event.target.value as InvoiceStatus),
            })
          }
          sx={{ minWidth: 180 }}
        >
          {STATUS_OPTIONS.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {isError ? (
        <Alert severity="error">Failed to load invoices.</Alert>
      ) : (
        <Box sx={{ bgcolor: 'background.paper' }}>
          <DataGrid<Invoice>
            rows={data?.data ?? []}
            columns={columns}
            getRowId={(row) => row.invoiceId}
            loading={isLoading}
            rowCount={data?.paging.total ?? 0}
            pagination
            paginationMode="server"
            sortingMode="server"
            filterMode="server"
            disableColumnFilter
            disableColumnMenu
            disableRowSelectionOnClick
            paginationModel={paginationModel}
            onPaginationModelChange={(model) =>
              patch({ page: model.page + 1, pageSize: model.pageSize }, false)
            }
            sortModel={sortModel}
            onSortModelChange={(model) => {
              const next = model[0];
              patch({
                sortBy: next?.field as InvoiceSortField | undefined,
                sortOrder: next?.sort ?? undefined,
              });
            }}
            pageSizeOptions={[10, 25, 50]}
            onRowClick={(params) => navigate(`/invoices/${params.id}`)}
            sx={{ '& .MuiDataGrid-row': { cursor: 'pointer' } }}
          />
        </Box>
      )}
    </Stack>
  );
}
