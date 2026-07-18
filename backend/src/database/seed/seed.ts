import 'reflect-metadata';
import { config as loadEnv } from 'dotenv';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { buildDataSourceOptions } from '../data-source.options';
import { User } from '../entities/user.entity';
import { Invoice } from '../../invoices/entities/invoice.entity';
import { InvoiceItem } from '../../invoices/entities/invoice-item.entity';
import { buildSeedInvoices } from './seed-data';

loadEnv();

async function seed(): Promise<void> {
  const dataSource = new DataSource(buildDataSourceOptions());
  await dataSource.initialize();

  const email = process.env.SEED_USER_EMAIL;
  const password = process.env.SEED_USER_PASSWORD;

  if (!email || !password) {
    throw new Error('SEED_USER_EMAIL and SEED_USER_PASSWORD must be set');
  }

  try {
    const users = dataSource.getRepository(User);
    const invoices = dataSource.getRepository(Invoice);
    const items = dataSource.getRepository(InvoiceItem);

    let user = await users.findOne({ where: { email } });
    if (!user) {
      user = users.create({
        email,
        passwordHash: await bcrypt.hash(password, 10),
        name: 'Demo User',
      });
      user = await users.save(user);
    }

    await items.createQueryBuilder().delete().execute();
    await invoices.createQueryBuilder().delete().execute();

    const records = buildSeedInvoices(user.id);
    await invoices.save(records);

    console.log(
      `Seed complete: user "${email}" and ${records.length} invoices inserted.`,
    );
  } finally {
    await dataSource.destroy();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
