import { z } from 'zod';

/** Response schemas are tolerant (passthrough, optional) but pin the fields the UI relies on. */
const id = z.string();
const dateish = z.union([z.string(), z.date()]).nullable().optional();

export const userSchema = z
  .object({
    _id: id,
    firstname: z.string().optional(),
    lastname: z.string().optional(),
    email: z.string().optional(),
    contactNumber: z.string().optional(),
    additionalPhoneNumber: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zip: z.union([z.number(), z.string()]).nullable().optional(),
    avatar: z.any().optional(),
    membershipNumber: z.union([z.number(), z.string()]).nullable().optional(),
    membershipTier: z.string().optional(),
    packageName: z.string().optional(),
    membershipStatus: z.string().optional(),
    membershipDisplay: z.string().optional(),
    membershipStartDate: dateish,
    membershipExpiryDate: dateish,
    totalDaysAllowed: z.number().optional(),
    totalDaysUsed: z.number().optional(),
    daysLeft: z.number().optional(),
    kycStatus: z.string().optional(),
    kycDocumentType: z.string().optional(),
    kycDocumentNumber: z.string().optional(),
    isEmailVerified: z.boolean().optional(),
    mustChangePassword: z.boolean().optional(),
    lastLoginAt: dateish,
    status: z.string().optional(),
    agreement: z
      .object({
        url: z.string().optional(),
        fileName: z.string().optional(),
        fileSize: z.number().optional(),
        uploadedAt: dateish,
      })
      .passthrough()
      .optional(),
  })
  .passthrough();
export type User = z.infer<typeof userSchema>;

export const loginResponseSchema = z
  .object({
    success: z.boolean().optional(),
    message: z.string().optional(),
    token: z.string().optional(),
    user: userSchema.optional(),
    userId: z.string().optional(),
    otpRequired: z.boolean().optional(),
    requiresOtp: z.boolean().optional(),
    requireOtp: z.boolean().optional(),
    mustChangePassword: z.boolean().optional(),
    permissions: z.array(z.string()).optional(),
  })
  .passthrough();

export const verifyOtpResponseSchema = z
  .object({
    success: z.boolean().optional(),
    token: z.string(),
    user: userSchema,
    permissions: z.array(z.string()).optional(),
  })
  .passthrough();

export const meResponseSchema = z
  .object({
    success: z.boolean().optional(),
    user: userSchema,
    permissions: z.array(z.string()).optional(),
    isCrmIdentity: z.boolean().optional(),
  })
  .passthrough();

export const refreshSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  accessTokenExpiresIn: z.number(),
});

export const profileResponse = z.object({ success: z.boolean().optional(), user: userSchema }).passthrough();

/** Output of GET destination-booking-query/policy: all figures are server-computed. */
export const policySchema = z
  .object({
    packageName: z.string().nullable().optional(),
    membershipNumber: z.union([z.number(), z.string()]).nullable().optional(),
    membershipStartDate: dateish,
    membershipExpiryDate: dateish,
    totalDaysAllowed: z.number().optional(),
    totalDaysUsed: z.number().optional(),
    remainingNights: z.number().optional(),
    eligible: z.boolean().optional(),
    minimumNights: z.number().optional(),
    maximumNights: z.number().optional(),
    reviewFromNights: z.number().optional(),
  })
  .passthrough();
export type Policy = z.infer<typeof policySchema>;

export const usageEntrySchema = z
  .object({
    _id: id,
    bookingReference: z.string().nullable().optional(),
    resortName: z.string().optional(),
    city: z.string().optional(),
    startDate: dateish,
    endDate: dateish,
    daysUsed: z.number().optional(),
    previousBalance: z.number().optional(),
    newBalance: z.number().optional(),
    daysLeft: z.number().optional(),
    entryType: z.string().optional(),
    adjustmentDelta: z.number().optional(),
    allocationDelta: z.number().optional(),
    isReversed: z.boolean().optional(),
    statusLabel: z.string().optional(),
    notes: z.string().optional(),
    createdAt: dateish,
  })
  .passthrough();
export type UsageEntry = z.infer<typeof usageEntrySchema>;

export const usageResponseSchema = z
  .object({
    success: z.boolean().optional(),
    usages: z.array(usageEntrySchema),
    totalDaysAllowed: z.number().optional(),
    totalDaysUsed: z.number().optional(),
    daysLeft: z.number().optional(),
    latestMembership: z.string().nullable().optional(),
  })
  .passthrough();

export const bookingSchema = z
  .object({
    _id: id,
    queryReference: z.string().optional(),
    destination: z.string().optional(),
    checkInDate: z.string().nullable().optional(),
    checkOutDate: z.string().nullable().optional(),
    nights: z.number().optional(),
    guests: z.string().optional(),
    rooms: z.number().optional(),
    queryType: z.string().optional(),
    includeFlight: z.boolean().optional(),
    flightDetails: z
      .object({
        tripType: z.string().optional(),
        fromCity: z.string().optional(),
        toCity: z.string().optional(),
        departureDate: z.string().optional(),
        returnDate: z.string().optional(),
        cabinClass: z.string().optional(),
      })
      .passthrough()
      .optional(),
    mealPreferences: z
      .object({
        mealsRequired: z.boolean().optional(),
        selectedMeals: z.array(z.string()).optional(),
        dietaryRequirements: z.string().optional(),
      })
      .passthrough()
      .optional(),
    status: z.string().optional(),
    workflowStatus: z.string().optional(),
    adminRemarks: z.string().optional(),
    approvalNotes: z.string().optional(),
    requiresMrdReview: z.boolean().optional(),
    workflowHistory: z
      .array(
        z
          .object({
            from: z.string().optional(),
            to: z.string(),
            at: dateish,
            reason: z.string().optional(),
          })
          .passthrough(),
      )
      .optional(),
    createdAt: z.string().optional(),
  })
  .passthrough();
export type Booking = z.infer<typeof bookingSchema>;
export const bookingsResponse = z.object({ success: z.boolean().optional(), queries: z.array(bookingSchema) }).passthrough();
export const submitBookingResponse = z
  .object({
    success: z.boolean().optional(),
    duplicate: z.boolean().optional(),
    message: z.string().optional(),
    queryReference: z.string().optional(),
    workflowStatus: z.string().optional(),
  })
  .passthrough();

export const reviewSchema = z
  .object({
    _id: z.string().optional(),
    createdBy: z.string().optional(),
    rating: z.number(),
    comment: z.string().optional(),
    status: z.string().optional(),
    createdAt: dateish,
  })
  .passthrough();
export type DestinationReview = z.infer<typeof reviewSchema>;

export const destinationSchema = z
  .object({
    _id: id,
    name: z.string(),
    location: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    description: z.string().optional(),
    category: z.string().optional(),
    hotelCategory: z.string().optional(),
    roomTypes: z.array(z.string()).optional(),
    address: z.string().optional(),
    ratings: z.number().optional(),
    numOfReviews: z.number().optional(),
    images: z.array(z.object({ url: z.string().optional() }).passthrough()).optional(),
  })
  .passthrough();
export type Destination = z.infer<typeof destinationSchema>;
export const destinationsResponse = z.object({
  destinations: z.array(destinationSchema),
  locations: z.array(z.string()).optional(),
  pagination: z.object({ current_page: z.number(), total_pages: z.number(), total: z.number() }).passthrough(),
});
export const destinationResponse = z.object({ destination: destinationSchema });
export const reviewsResponseSchema = z.object({ success: z.boolean().optional(), reviews: z.array(reviewSchema) }).passthrough();

export const conversationSchema = z
  .object({
    _id: id,
    subject: z.string().optional(),
    category: z.string().optional(),
    status: z.string().optional(),
    approvalStatus: z.string().optional(),
    bookingReference: z.string().optional(),
    lastMessageText: z.string().optional(),
    lastMessageAt: dateish,
    unreadCountCustomer: z.number().optional(),
    isLocked: z.boolean().optional(),
    isClientReadOnly: z.boolean().optional(),
    assignedStaff: z.any().optional(),
  })
  .passthrough();
export type Conversation = z.infer<typeof conversationSchema>;

export const messageSchema = z
  .object({
    _id: id,
    content: z.string().optional(),
    senderType: z.string().optional(),
    senderName: z.string().optional(),
    senderRole: z.string().optional(),
    isClient: z.boolean().optional(),
    isStaff: z.boolean().optional(),
    isSystem: z.boolean().optional(),
    isDeleted: z.boolean().optional(),
    createdAt: dateish,
  })
  .passthrough();
export type ConversationMessage = z.infer<typeof messageSchema>;

export const conversationsListResponseSchema = z
  .object({
    success: z.boolean().optional(),
    conversations: z.array(conversationSchema),
  })
  .passthrough();

export const conversationDetailResponseSchema = z
  .object({
    success: z.boolean().optional(),
    conversation: conversationSchema,
    messages: z.array(messageSchema),
  })
  .passthrough();

export const createConversationResponseSchema = z
  .object({
    success: z.boolean().optional(),
    conversation: conversationSchema,
  })
  .passthrough();

export const sendMessageResponseSchema = z
  .object({
    success: z.boolean().optional(),
    message: messageSchema.optional(),
  })
  .passthrough();

export const invoiceSchema = z
  .object({
    _id: id,
    invoiceNumber: z.string().optional(),
    referenceNumber: z.string().optional(),
    invoiceDate: dateish,
    dueDate: dateish,
    membershipExpiryDate: dateish,
    membershipType: z.string().optional(),
    packageName: z.string().optional(),
    totalAmount: z.number().optional(),
    amountPaid: z.number().optional(),
    balanceDue: z.number().optional(),
    paymentStatus: z.string().optional(),
    status: z.string().optional(),
    pdfUrl: z.string().optional(),
    pdf: z.object({ url: z.string().optional() }).passthrough().optional(),
  })
  .passthrough();
export type Invoice = z.infer<typeof invoiceSchema>;
export const invoicesResponseSchema = z.object({ success: z.boolean().optional(), invoices: z.array(invoiceSchema) }).passthrough();

export const paymentSchema = z
  .object({
    _id: id,
    paymentId: z.string().optional(),
    orderId: z.string().optional(),
    razorpayPaymentId: z.string().optional(),
    amount: z.number().optional(),
    currency: z.string().optional(),
    status: z.string().optional(),
    purpose: z.string().optional(),
    category: z.string().optional(),
    method: z.string().optional(),
    createdAt: dateish,
  })
  .passthrough();
export type MemberPayment = z.infer<typeof paymentSchema>;
export const paymentsResponseSchema = z.object({ success: z.boolean().optional(), payments: z.array(paymentSchema) }).passthrough();

export const documentItemSchema = z
  .object({
    _id: id,
    documentId: z.string().optional(),
    originalFileName: z.string().optional(),
    mimeType: z.string().optional(),
    fileSize: z.number().optional(),
    category: z.string().optional(),
    categoryLabel: z.string().optional(),
    message: z.string().optional(),
    uploadedAt: dateish,
    verificationStatus: z.string().optional(),
    status: z.string().optional(),
    previewUrl: z.string().optional(),
    downloadUrl: z.string().optional(),
    kycMetadata: z
      .object({
        documentType: z.string().optional(),
        documentNumber: z.string().optional(),
        verificationStatus: z.string().optional(),
        reviewNotes: z.string().optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();
export type MemberDocument = z.infer<typeof documentItemSchema>;
export const documentsResponseSchema = z
  .object({
    success: z.boolean().optional(),
    documents: z.array(documentItemSchema),
  })
  .passthrough();
export const documentDownloadResponseSchema = z
  .object({
    success: z.boolean().optional(),
    url: z.string(),
    fileName: z.string().optional(),
  })
  .passthrough();

export const conciergeResponseSchema = z
  .object({
    success: z.boolean().optional(),
    answer: z.string(),
    intent: z.string().optional(),
    suggestedFollowUps: z.array(z.string()).optional(),
  })
  .passthrough();
