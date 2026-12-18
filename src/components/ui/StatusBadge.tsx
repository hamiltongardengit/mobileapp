import React from 'react';
import { Badge, BadgeTone } from './index';
import type { BookingDisplayStatus } from '@/features/bookings/statusAdapter';

const LABEL: Record<BookingDisplayStatus, string> = {
  submitted: 'Submitted', inReview: 'Under review', approved: 'Approved', confirmed: 'Confirmed',
  completed: 'Completed', rejected: 'Rejected', cancelled: 'Cancelled', unknown: '',
};
const TONE: Record<BookingDisplayStatus, BadgeTone> = {
  submitted: 'info', inReview: 'warning', approved: 'success', confirmed: 'success', completed: 'neutral', rejected: 'danger', cancelled: 'danger', unknown: 'neutral',
};

export function StatusBadge({ status, raw }: { status: BookingDisplayStatus; raw: string }) {
  return <Badge label={LABEL[status] || raw || 'Status unavailable'} tone={TONE[status]} />;
}
