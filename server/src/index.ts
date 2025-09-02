import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schemas
import { z } from 'zod';
import {
  newMemberRegistrationInputSchema,
  loginInputSchema,
  updateUserInputSchema,
  createPaymentInputSchema,
  updatePaymentStatusInputSchema,
  paymentFilterSchema,
  midtransCallbackSchema,
  createDocumentInputSchema,
  exportDataInputSchema,
  type User
} from './schema';

// Import handlers
import { loginUser, verifyToken } from './handlers/auth';
import { registerNewMember, checkEmailAvailability } from './handlers/user_registration';
import { 
  getUserById, 
  getAllUsers, 
  updateUser, 
  deleteUser, 
  getUserDashboard 
} from './handlers/user_management';
import { 
  createPayment,
  getPaymentsByUserId,
  getAllPayments,
  createMemberRenewal,
  updatePaymentStatus
} from './handlers/payment_management';
import { processMidtransCallback, checkPaymentStatus } from './handlers/midtrans_integration';
import { 
  generateReceiptPDF,
  generateCertificatePDF,
  getDocumentsByUserId,
  regenerateCertificate,
  validateCertificateQR,
  downloadDocument
} from './handlers/document_management';
import { sendWhatsAppNotification, testWhatsAppConnection } from './handlers/whatsapp_notification';
import { 
  exportMemberData, 
  exportPaymentData, 
  generateMemberReport, 
  generatePaymentReport 
} from './handlers/data_export';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

// Mock authentication context (to be properly implemented)
const authenticatedProcedure = publicProcedure.use(async ({ next, ctx }) => {
  // This should verify JWT token and add user to context
  return next({
    ctx: {
      ...ctx,
      user: null as User | null
    }
  });
});

const adminProcedure = authenticatedProcedure.use(async ({ next, ctx }) => {
  // This should verify user is admin
  if (!ctx.user || ctx.user.role !== 'admin') {
    throw new Error('Admin access required');
  }
  return next({ ctx });
});

const appRouter = router({
  // Health check
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Authentication routes
  auth: router({
    login: publicProcedure
      .input(loginInputSchema)
      .mutation(({ input }) => loginUser(input)),
    
    verifyToken: publicProcedure
      .input(z.string())
      .query(({ input }) => verifyToken(input)),
  }),

  // User registration and management
  users: router({
    register: publicProcedure
      .input(newMemberRegistrationInputSchema)
      .mutation(({ input }) => registerNewMember(input)),
    
    checkEmail: publicProcedure
      .input(z.string().email())
      .query(({ input }) => checkEmailAvailability(input)),
    
    getById: authenticatedProcedure
      .input(z.number())
      .query(({ input }) => getUserById(input)),
    
    getDashboard: authenticatedProcedure
      .input(z.number())
      .query(({ input }) => getUserDashboard(input)),
    
    update: authenticatedProcedure
      .input(updateUserInputSchema)
      .mutation(({ input }) => updateUser(input)),
    
    // Admin only routes
    getAll: adminProcedure
      .query(() => getAllUsers()),
    
    delete: adminProcedure
      .input(z.number())
      .mutation(({ input }) => deleteUser(input)),
  }),

  // Payment management
  payments: router({
    create: authenticatedProcedure
      .input(createPaymentInputSchema)
      .mutation(({ input }) => createPayment(input)),
    
    getByUserId: authenticatedProcedure
      .input(z.number())
      .query(({ input }) => getPaymentsByUserId(input)),
    
    createRenewal: authenticatedProcedure
      .input(z.number())
      .mutation(({ input }) => createMemberRenewal(input)),
    
    // Midtrans integration
    callback: publicProcedure
      .input(midtransCallbackSchema)
      .mutation(({ input }) => processMidtransCallback(input)),
    
    checkStatus: authenticatedProcedure
      .input(z.string())
      .query(({ input }) => checkPaymentStatus(input)),
    
    // Admin only routes
    getAll: adminProcedure
      .input(paymentFilterSchema.optional())
      .query(({ input }) => getAllPayments(input)),
    
    updateStatus: adminProcedure
      .input(updatePaymentStatusInputSchema)
      .mutation(({ input }) => updatePaymentStatus(input)),
  }),

  // Document management
  documents: router({
    getByUserId: authenticatedProcedure
      .input(z.number())
      .query(({ input }) => getDocumentsByUserId(input)),
    
    generateReceipt: authenticatedProcedure
      .input(z.number())
      .mutation(({ input }) => generateReceiptPDF(input)),
    
    generateCertificate: authenticatedProcedure
      .input(z.number())
      .mutation(({ input }) => generateCertificatePDF(input)),
    
    download: authenticatedProcedure
      .input(z.object({ documentId: z.number(), userId: z.number() }))
      .query(({ input }) => downloadDocument(input.documentId, input.userId)),
    
    validateCertificate: publicProcedure
      .input(z.string())
      .query(({ input }) => validateCertificateQR(input)),
    
    // Admin only routes
    regenerateCertificate: adminProcedure
      .input(z.number())
      .mutation(({ input }) => regenerateCertificate(input)),
  }),

  // WhatsApp notifications
  notifications: router({
    sendWhatsApp: authenticatedProcedure
      .input(z.object({
        phoneNumbers: z.array(z.string()),
        userName: z.string(),
        isRenewal: z.boolean().optional()
      }))
      .mutation(({ input }) => sendWhatsAppNotification(input.phoneNumbers, input.userName, input.isRenewal)),
    
    testConnection: adminProcedure
      .query(() => testWhatsAppConnection()),
  }),

  // Data export and reporting
  reports: router({
    exportMembers: adminProcedure
      .input(exportDataInputSchema)
      .mutation(({ input }) => exportMemberData(input)),
    
    exportPayments: adminProcedure
      .input(exportDataInputSchema)
      .mutation(({ input }) => exportPaymentData(input)),
    
    memberStats: adminProcedure
      .query(() => generateMemberReport()),
    
    paymentStats: adminProcedure
      .input(z.object({
        startDate: z.coerce.date(),
        endDate: z.coerce.date()
      }))
      .query(({ input }) => generatePaymentReport(input.startDate, input.endDate)),
  }),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`APPTNU TRPC server listening at port: ${port}`);
}

start();