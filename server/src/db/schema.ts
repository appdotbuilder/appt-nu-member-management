import { serial, text, pgTable, timestamp, numeric, integer, boolean, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Define enums
export const roleEnum = pgEnum('role', ['user', 'admin']);
export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'success', 'expired']);
export const documentTypeEnum = pgEnum('document_type', ['kwitansi', 'sertifikat']);
export const statusAkreditasiEnum = pgEnum('status_akreditasi', ['A', 'B', 'C', 'Unggul', 'Baik Sekali', 'Baik', 'Tidak Terakreditasi']);

// Users table
export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  nama_perguruan_tinggi: text('nama_perguruan_tinggi').notNull(),
  nama_kepala_perpustakaan: text('nama_kepala_perpustakaan').notNull(),
  no_hp_kepala: text('no_hp_kepala').notNull(),
  nama_pic: text('nama_pic').notNull(),
  no_hp_pic: text('no_hp_pic').notNull(),
  alamat_institusi: text('alamat_institusi').notNull(),
  provinsi: text('provinsi').notNull(),
  email_institusi: text('email_institusi').notNull().unique(),
  email_perpustakaan: text('email_perpustakaan').notNull(),
  url_website: text('url_website'), // Nullable by default
  url_opac: text('url_opac'), // Nullable by default
  url_repository: text('url_repository'), // Nullable by default
  repository_onesearch: boolean('repository_onesearch').notNull().default(false),
  jumlah_koleksi: integer('jumlah_koleksi').notNull().default(0),
  status_akreditasi: statusAkreditasiEnum('status_akreditasi').notNull(),
  password: text('password').notNull(), // Store hashed password
  role: roleEnum('role').notNull().default('user'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Payments table
export const paymentsTable = pgTable('payments', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(), // Use numeric for monetary values
  status: paymentStatusEnum('status').notNull().default('pending'),
  midtrans_order_id: text('midtrans_order_id').notNull().unique(),
  midtrans_transaction_id: text('midtrans_transaction_id'), // Nullable, set after payment
  expired_at: timestamp('expired_at').notNull(), // 7 days from creation
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Documents table
export const documentsTable = pgTable('documents', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  type: documentTypeEnum('type').notNull(),
  file_path: text('file_path').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Relations
export const usersRelations = relations(usersTable, ({ many }) => ({
  payments: many(paymentsTable),
  documents: many(documentsTable)
}));

export const paymentsRelations = relations(paymentsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [paymentsTable.user_id],
    references: [usersTable.id]
  })
}));

export const documentsRelations = relations(documentsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [documentsTable.user_id],
    references: [usersTable.id]
  })
}));

// TypeScript types for the table schemas
export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;

export type Payment = typeof paymentsTable.$inferSelect;
export type NewPayment = typeof paymentsTable.$inferInsert;

export type Document = typeof documentsTable.$inferSelect;
export type NewDocument = typeof documentsTable.$inferInsert;

// Export all tables and relations for proper query building
export const tables = { 
  users: usersTable, 
  payments: paymentsTable, 
  documents: documentsTable 
};

export const tableRelations = {
  usersRelations,
  paymentsRelations,
  documentsRelations
};