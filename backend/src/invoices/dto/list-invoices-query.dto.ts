import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
export enum InvoiceSortField {
  InvoiceDate = 'invoiceDate',
  DueDate = 'dueDate',
  TotalAmount = 'totalAmount',
}

export enum SortOrder {
  Asc = 'asc',
  Desc = 'desc',
}

export enum InvoiceStatusFilter {
  Draft = 'Draft',
  Pending = 'Pending',
  Paid = 'Paid',
  Overdue = 'Overdue',
}

export class ListInvoicesQueryDto {
  @ApiPropertyOptional({
    description:
      'Partial, case-insensitive search on invoice number or customer name',
  })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ enum: InvoiceStatusFilter })
  @IsOptional()
  @IsEnum(InvoiceStatusFilter)
  status?: InvoiceStatusFilter;

  @ApiPropertyOptional({
    example: '2026-01-01',
    description: 'Invoices on/after this date',
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  fromDate?: string;

  @ApiPropertyOptional({
    example: '2026-12-31',
    description: 'Invoices on/before this date',
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  toDate?: string;

  @ApiPropertyOptional({
    enum: InvoiceSortField,
    default: InvoiceSortField.InvoiceDate,
  })
  @IsOptional()
  @IsEnum(InvoiceSortField)
  sortBy: InvoiceSortField = InvoiceSortField.InvoiceDate;

  @ApiPropertyOptional({ enum: SortOrder, default: SortOrder.Desc })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder: SortOrder = SortOrder.Desc;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 10;
}
