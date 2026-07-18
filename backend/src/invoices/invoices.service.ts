import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { InvoiceStatus } from '../common/enums/invoice-status.enum';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { calculateTotals } from './domain/invoice-calculations';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { InvoiceResponseDto } from './dto/invoice-response.dto';
import {
  InvoiceSortField,
  InvoiceStatusFilter,
  ListInvoicesQueryDto,
  SortOrder,
} from './dto/list-invoices-query.dto';
import { Invoice } from './entities/invoice.entity';
import { InvoiceItem } from './entities/invoice-item.entity';
import { toInvoiceResponse } from './invoice.mapper';

const DEFAULT_TAX_PERCENT = 10;
const DEFAULT_DISCOUNT = 0;

const SORT_COLUMNS: Record<InvoiceSortField, string> = {
  [InvoiceSortField.InvoiceDate]: 'invoice.invoiceDate',
  [InvoiceSortField.DueDate]: 'invoice.dueDate',
  [InvoiceSortField.TotalAmount]: 'invoice.totalAmount',
};

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoices: Repository<Invoice>,
  ) {}

  async create(
    dto: CreateInvoiceDto,
    userId: string,
  ): Promise<InvoiceResponseDto> {
    const existing = await this.invoices.findOne({
      where: { invoiceNumber: dto.invoiceNumber },
    });

    if (existing) {
      throw new ConflictException(
        `Invoice number ${dto.invoiceNumber} already exists`,
      );
    }

    const totals = calculateTotals({
      quantity: dto.item.quantity,
      rate: dto.item.rate,
      taxPercent: dto.taxPercent ?? DEFAULT_TAX_PERCENT,
      discount: dto.discount ?? DEFAULT_DISCOUNT,
      totalPaid: 0,
    });

    const item = new InvoiceItem();
    item.name = dto.item.name;
    item.quantity = dto.item.quantity;
    item.rate = dto.item.rate;

    const invoice = this.invoices.create({
      invoiceNumber: dto.invoiceNumber,
      invoiceReference: dto.invoiceReference ?? null,
      invoiceDate: dto.invoiceDate,
      dueDate: dto.dueDate,
      currency: dto.currency,
      currencySymbol: dto.currencySymbol ?? null,
      description: dto.description ?? null,
      status: InvoiceStatus.Draft,
      ...totals,
      customerFullname: dto.customer.fullname,
      customerEmail: dto.customer.email,
      customerMobileNumber: dto.customer.mobileNumber ?? null,
      customerAddress: dto.customer.address ?? null,
      items: [item],
      createdBy: userId,
    });

    try {
      const saved = await this.invoices.save(invoice);
      return toInvoiceResponse(saved);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException(
          `Invoice number ${dto.invoiceNumber} already exists`,
        );
      }
      throw error;
    }
  }

  async findAll(
    query: ListInvoicesQueryDto,
  ): Promise<PaginatedResponseDto<InvoiceResponseDto>> {
    const todayIso = new Date().toISOString().slice(0, 10);
    const qb = this.invoices
      .createQueryBuilder('invoice')
      .leftJoinAndSelect('invoice.items', 'item');

    if (query.keyword) {
      qb.andWhere(
        new Brackets((w) => {
          w.where('invoice.invoiceNumber ILIKE :kw', {
            kw: `%${query.keyword}%`,
          }).orWhere('invoice.customerFullname ILIKE :kw', {
            kw: `%${query.keyword}%`,
          });
        }),
      );
    }

    if (query.fromDate) {
      qb.andWhere('invoice.invoiceDate >= :fromDate', {
        fromDate: query.fromDate,
      });
    }

    if (query.toDate) {
      qb.andWhere('invoice.invoiceDate <= :toDate', { toDate: query.toDate });
    }

    this.applyStatusFilter(qb, query.status, todayIso);

    qb.orderBy(
      SORT_COLUMNS[query.sortBy],
      query.sortOrder === SortOrder.Asc ? 'ASC' : 'DESC',
    );

    qb.skip((query.page - 1) * query.pageSize).take(query.pageSize);

    const [rows, total] = await qb.getManyAndCount();

    return {
      data: rows.map((row) => toInvoiceResponse(row)),
      paging: { page: query.page, pageSize: query.pageSize, total },
    };
  }

  async findOne(invoiceId: string): Promise<InvoiceResponseDto> {
    const invoice = await this.invoices.findOne({ where: { invoiceId } });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return toInvoiceResponse(invoice);
  }

  private applyStatusFilter(
    qb: ReturnType<Repository<Invoice>['createQueryBuilder']>,
    status: InvoiceStatusFilter | undefined,
    todayIso: string,
  ): void {
    if (!status) {
      return;
    }

    if (status === InvoiceStatusFilter.Overdue) {
      qb.andWhere('invoice.status != :paid', {
        paid: InvoiceStatus.Paid,
      }).andWhere('invoice.dueDate < :today', { today: todayIso });
      return;
    }

    if (status === InvoiceStatusFilter.Paid) {
      qb.andWhere('invoice.status = :status', { status });
      return;
    }

    qb.andWhere('invoice.status = :status', { status }).andWhere(
      'invoice.dueDate >= :today',
      { today: todayIso },
    );
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code: string }).code === '23505'
    );
  }
}
