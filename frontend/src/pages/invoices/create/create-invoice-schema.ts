import { z } from 'zod';

export const createInvoiceSchema = z
  .object({
    invoiceNumber: z.string().min(1, 'Invoice number is required'),
    invoiceReference: z.string().optional(),
    invoiceDate: z.string().min(1, 'Invoice date is required'),
    dueDate: z.string().min(1, 'Due date is required'),
    currency: z.string().min(1, 'Currency is required'),
    description: z.string().optional(),
    customer: z.object({
      fullname: z.string().min(1, 'Customer name is required'),
      email: z
        .string()
        .min(1, 'Email is required')
        .email('Enter a valid email'),
      mobileNumber: z.string().optional(),
      address: z.string().optional(),
    }),
    item: z.object({
      name: z.string().min(1, 'Item name is required'),
      quantity: z.coerce
        .number({ message: 'Quantity is required' })
        .int('Quantity must be a whole number')
        .positive('Quantity must be greater than 0'),
      rate: z.coerce
        .number({ message: 'Rate is required' })
        .positive('Rate must be greater than 0'),
    }),
    taxPercent: z.coerce.number().min(0, 'Tax cannot be negative'),
    discount: z.coerce.number().min(0, 'Discount cannot be negative'),
  })
  .refine((data) => data.dueDate >= data.invoiceDate, {
    path: ['dueDate'],
    message: 'Due date must be on or after invoice date',
  });

export type CreateInvoiceFormValues = z.input<typeof createInvoiceSchema>;
export type CreateInvoiceParsedValues = z.output<typeof createInvoiceSchema>;
