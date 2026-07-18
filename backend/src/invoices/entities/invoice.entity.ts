import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { InvoiceStatus } from '../../common/enums/invoice-status.enum';
import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { InvoiceItem } from './invoice-item.entity';

const MONEY_COLUMN = {
  type: 'numeric' as const,
  precision: 14,
  scale: 2,
  transformer: decimalTransformer,
};

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid', { name: 'invoice_id' })
  invoiceId: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64, name: 'invoice_number' })
  invoiceNumber: string;

  @Column({
    type: 'varchar',
    length: 64,
    name: 'invoice_reference',
    nullable: true,
  })
  invoiceReference: string | null;

  @Index()
  @Column({ type: 'date', name: 'invoice_date' })
  invoiceDate: string;

  @Index()
  @Column({ type: 'date', name: 'due_date' })
  dueDate: string;

  @Column({ type: 'varchar', length: 3 })
  currency: string;

  @Column({
    type: 'varchar',
    length: 8,
    name: 'currency_symbol',
    nullable: true,
  })
  currencySymbol: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string | null;

  @Index()
  @Column({ type: 'enum', enum: InvoiceStatus, default: InvoiceStatus.Draft })
  status: InvoiceStatus;

  @Column({ ...MONEY_COLUMN, name: 'invoice_sub_total' })
  invoiceSubTotal: number;

  @Column({ ...MONEY_COLUMN, name: 'total_tax' })
  totalTax: number;

  @Column({ ...MONEY_COLUMN, name: 'total_discount' })
  totalDiscount: number;

  @Index()
  @Column({ ...MONEY_COLUMN, name: 'total_amount' })
  totalAmount: number;

  @Column({ ...MONEY_COLUMN, name: 'total_paid', default: 0 })
  totalPaid: number;

  @Column({ ...MONEY_COLUMN, name: 'balance_amount' })
  balanceAmount: number;

  @Column({ type: 'varchar', length: 160, name: 'customer_fullname' })
  customerFullname: string;

  @Column({ type: 'varchar', length: 320, name: 'customer_email' })
  customerEmail: string;

  @Column({
    type: 'varchar',
    length: 32,
    name: 'customer_mobile_number',
    nullable: true,
  })
  customerMobileNumber: string | null;

  @Column({
    type: 'varchar',
    length: 500,
    name: 'customer_address',
    nullable: true,
  })
  customerAddress: string | null;

  @OneToMany(() => InvoiceItem, (item) => item.invoice, {
    cascade: true,
    eager: true,
  })
  items: InvoiceItem[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ type: 'uuid', name: 'created_by' })
  createdBy: string;
}
