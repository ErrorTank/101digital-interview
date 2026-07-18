import { ApiProperty } from '@nestjs/swagger';
import type { InvoiceDisplayStatus } from '../../common/enums/invoice-status.enum';

export class InvoiceItemDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  rate: number;
}

export class InvoiceCustomerDto {
  @ApiProperty()
  fullname: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ nullable: true })
  mobileNumber: string | null;

  @ApiProperty({ nullable: true })
  address: string | null;
}

export class InvoiceResponseDto {
  @ApiProperty({ format: 'uuid' })
  invoiceId: string;

  @ApiProperty()
  invoiceNumber: string;

  @ApiProperty({ nullable: true })
  invoiceReference: string | null;

  @ApiProperty({ example: '2026-06-03' })
  invoiceDate: string;

  @ApiProperty({ example: '2026-07-03' })
  dueDate: string;

  @ApiProperty()
  currency: string;

  @ApiProperty({ nullable: true })
  currencySymbol: string | null;

  @ApiProperty({ nullable: true })
  description: string | null;

  @ApiProperty({ enum: ['Draft', 'Pending', 'Paid', 'Overdue'] })
  status: InvoiceDisplayStatus;

  @ApiProperty()
  invoiceSubTotal: number;

  @ApiProperty()
  totalTax: number;

  @ApiProperty()
  totalDiscount: number;

  @ApiProperty()
  totalAmount: number;

  @ApiProperty()
  totalPaid: number;

  @ApiProperty()
  balanceAmount: number;

  @ApiProperty({ type: InvoiceCustomerDto })
  customer: InvoiceCustomerDto;

  @ApiProperty({ type: [InvoiceItemDto] })
  items: InvoiceItemDto[];

  @ApiProperty()
  createdAt: string;

  @ApiProperty({ format: 'uuid' })
  createdBy: string;
}
