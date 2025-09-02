import { z } from 'zod';

// Role enum
export const roleEnum = z.enum(['user', 'admin']);

// Payment status enum
export const paymentStatusEnum = z.enum(['pending', 'success', 'expired']);

// Document type enum
export const documentTypeEnum = z.enum(['kwitansi', 'sertifikat']);

// Status akreditasi enum (common values for Indonesian institutions)
export const statusAkreditasiEnum = z.enum(['A', 'B', 'C', 'Unggul', 'Baik Sekali', 'Baik', 'Tidak Terakreditasi']);

// User schema
export const userSchema = z.object({
  id: z.number(),
  nama_perguruan_tinggi: z.string(),
  nama_kepala_perpustakaan: z.string(),
  no_hp_kepala: z.string(),
  nama_pic: z.string(),
  no_hp_pic: z.string(),
  alamat_institusi: z.string(),
  provinsi: z.string(),
  email_institusi: z.string().email(),
  email_perpustakaan: z.string().email(),
  url_website: z.string().nullable(),
  url_opac: z.string().nullable(),
  url_repository: z.string().nullable(),
  repository_onesearch: z.boolean(),
  jumlah_koleksi: z.number().int().nonnegative(),
  status_akreditasi: statusAkreditasiEnum,
  password: z.string(),
  role: roleEnum,
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// New member registration input schema
export const newMemberRegistrationInputSchema = z.object({
  nama_perguruan_tinggi: z.string().min(1),
  nama_kepala_perpustakaan: z.string().min(1),
  no_hp_kepala: z.string().min(1),
  nama_pic: z.string().min(1),
  no_hp_pic: z.string().min(1),
  alamat_institusi: z.string().min(1),
  provinsi: z.string().min(1),
  email_institusi: z.string().email(),
  email_perpustakaan: z.string().email(),
  url_website: z.string().url().nullable().optional(),
  url_opac: z.string().url().nullable().optional(),
  url_repository: z.string().url().nullable().optional(),
  repository_onesearch: z.boolean(),
  jumlah_koleksi: z.number().int().nonnegative(),
  status_akreditasi: statusAkreditasiEnum,
  password: z.string().min(6)
});

export type NewMemberRegistrationInput = z.infer<typeof newMemberRegistrationInputSchema>;

// User login input schema
export const loginInputSchema = z.object({
  email_institusi: z.string().email(),
  password: z.string()
});

export type LoginInput = z.infer<typeof loginInputSchema>;

// Update user input schema
export const updateUserInputSchema = z.object({
  id: z.number(),
  nama_perguruan_tinggi: z.string().min(1).optional(),
  nama_kepala_perpustakaan: z.string().min(1).optional(),
  no_hp_kepala: z.string().min(1).optional(),
  nama_pic: z.string().min(1).optional(),
  no_hp_pic: z.string().min(1).optional(),
  alamat_institusi: z.string().min(1).optional(),
  provinsi: z.string().min(1).optional(),
  email_institusi: z.string().email().optional(),
  email_perpustakaan: z.string().email().optional(),
  url_website: z.string().url().nullable().optional(),
  url_opac: z.string().url().nullable().optional(),
  url_repository: z.string().url().nullable().optional(),
  repository_onesearch: z.boolean().optional(),
  jumlah_koleksi: z.number().int().nonnegative().optional(),
  status_akreditasi: statusAkreditasiEnum.optional(),
  role: roleEnum.optional()
});

export type UpdateUserInput = z.infer<typeof updateUserInputSchema>;

// Payment schema
export const paymentSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  amount: z.number(),
  status: paymentStatusEnum,
  midtrans_order_id: z.string(),
  midtrans_transaction_id: z.string().nullable(),
  expired_at: z.coerce.date(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Payment = z.infer<typeof paymentSchema>;

// Create payment input schema
export const createPaymentInputSchema = z.object({
  user_id: z.number(),
  amount: z.number().positive(),
  midtrans_order_id: z.string()
});

export type CreatePaymentInput = z.infer<typeof createPaymentInputSchema>;

// Update payment status input schema
export const updatePaymentStatusInputSchema = z.object({
  midtrans_order_id: z.string(),
  status: paymentStatusEnum,
  midtrans_transaction_id: z.string().optional()
});

export type UpdatePaymentStatusInput = z.infer<typeof updatePaymentStatusInputSchema>;

// Document schema
export const documentSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  type: documentTypeEnum,
  file_path: z.string(),
  created_at: z.coerce.date()
});

export type Document = z.infer<typeof documentSchema>;

// Create document input schema
export const createDocumentInputSchema = z.object({
  user_id: z.number(),
  type: documentTypeEnum,
  file_path: z.string()
});

export type CreateDocumentInput = z.infer<typeof createDocumentInputSchema>;

// Admin filter schemas
export const paymentFilterSchema = z.object({
  status: paymentStatusEnum.optional(),
  user_id: z.number().optional(),
  start_date: z.coerce.date().optional(),
  end_date: z.coerce.date().optional()
});

export type PaymentFilter = z.infer<typeof paymentFilterSchema>;

// Midtrans callback schema
export const midtransCallbackSchema = z.object({
  order_id: z.string(),
  status_code: z.string(),
  transaction_status: z.string(),
  transaction_id: z.string(),
  gross_amount: z.string(),
  payment_type: z.string(),
  transaction_time: z.string(),
  signature_key: z.string()
});

export type MidtransCallback = z.infer<typeof midtransCallbackSchema>;

// Export formats enum
export const exportFormatEnum = z.enum(['excel', 'pdf']);

export const exportDataInputSchema = z.object({
  format: exportFormatEnum,
  filters: z.object({
    role: roleEnum.optional(),
    provinsi: z.string().optional(),
    status_akreditasi: statusAkreditasiEnum.optional(),
    created_after: z.coerce.date().optional(),
    created_before: z.coerce.date().optional()
  }).optional()
});

export type ExportDataInput = z.infer<typeof exportDataInputSchema>;