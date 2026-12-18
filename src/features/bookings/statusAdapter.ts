/**
 * Maps the backend booking lifecycle to display states.
 * Primary source: `workflowStatus` (Submitted, Pending MRD Review, Availability Check, Approved,
 * Rejected, Confirmed, Cancelled, Completed). Legacy `status` (Received, Working, Success, Failed)
 * is used only when workflowStatus is absent. Unknown values are shown as-is, never guessed.
 */
export type BookingDisplayStatus =
  | 'submitted' | 'inReview' | 'approved' | 'confirmed' | 'completed' | 'rejected' | 'cancelled' | 'unknown';

const WORKFLOW: Record<string, BookingDisplayStatus> = {
  submitted: 'submitted',
  'pending mrd review': 'inReview',
  'availability check': 'inReview',
  approved: 'approved',
  confirmed: 'confirmed',
  completed: 'completed',
  rejected: 'rejected',
  cancelled: 'cancelled',
};
const LEGACY: Record<string, BookingDisplayStatus> = {
  received: 'submitted',
  working: 'inReview',
  success: 'confirmed',
  failed: 'rejected',
};

export interface AdaptedStatus { status: BookingDisplayStatus; raw: string }

export function adaptBookingStatus(b: { workflowStatus?: string | null; status?: string | null }): AdaptedStatus {
  const wf = (b.workflowStatus ?? '').trim();
  if (wf) return { status: WORKFLOW[wf.toLowerCase()] ?? 'unknown', raw: wf };
  const legacy = (b.status ?? '').trim();
  return { status: LEGACY[legacy.toLowerCase()] ?? 'unknown', raw: legacy };
}

/** Members may only follow a request; every decision belongs to MRD. */
export const isActiveBooking = (s: BookingDisplayStatus) => ['submitted', 'inReview', 'approved', 'confirmed'].includes(s);
