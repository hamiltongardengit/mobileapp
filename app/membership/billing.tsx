import React, { useState } from 'react';
import { Linking, View } from 'react-native';
import { Screen, AppText, Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { useMyInvoices, useMyPayments } from '@/hooks/queries';
import { useTheme, spacing } from '@/theme';

function statusTone(status?: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  const s = (status || '').toUpperCase();
  if (s === 'PAID' || s === 'CAPTURED' || s === 'SUCCESS' || s === 'COMPLETED') return 'success';
  if (s === 'FAILED' || s === 'CANCELLED' || s === 'OVERDUE' || s === 'REFUNDED') return 'danger';
  if (s === 'PENDING' || s === 'PARTIAL' || s === 'CREATED') return 'warning';
  return 'info';
}

const fmtDate = (d: unknown) => {
  if (!d) return '—';
  const dt = new Date(String(d));
  return isNaN(dt.getTime()) ? '—' : dt.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const fmtCurrency = (v?: number, cur = 'INR') =>
  typeof v === 'number' ? `${cur === 'INR' ? '₹' : `${cur} `}${v.toLocaleString()}` : '—';

export default function Billing() {
  const c = useTheme();
  const [tab, setTab] = useState<'invoices' | 'payments'>('invoices');
  const invQ = useMyInvoices();
  const payQ = useMyPayments();

  const refreshing = invQ.isRefetching || payQ.isRefetching;
  const refresh = () => { void invQ.refetch(); void payQ.refetch(); };

  return (
    <Screen onRefresh={refresh} refreshing={refreshing}>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button
          title={`Invoices (${invQ.data?.length ?? 0})`}
          variant={tab === 'invoices' ? 'primary' : 'secondary'}
          size="md"
          style={{ flex: 1 }}
          onPress={() => setTab('invoices')}
        />
        <Button
          title={`Payments (${payQ.data?.length ?? 0})`}
          variant={tab === 'payments' ? 'primary' : 'secondary'}
          size="md"
          style={{ flex: 1 }}
          onPress={() => setTab('payments')}
        />
      </View>

      {tab === 'invoices' ? (
        invQ.isLoading ? (
          <><Skeleton height={110} /><Skeleton height={110} /></>
        ) : invQ.isError ? (
          <ErrorState message="Could not load your invoices." onRetry={() => void invQ.refetch()} />
        ) : (invQ.data ?? []).length === 0 ? (
          <EmptyState icon="receipt-outline" title="No invoices found" body="Membership invoices issued to your account will appear here." />
        ) : (
          invQ.data!.map((inv) => {
            const st = inv.paymentStatus || inv.status || 'Issued';
            const pdf = inv.pdfUrl || inv.pdf?.url;
            return (
              <Card key={inv._id} style={{ gap: spacing.xs }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodyStrong" color={c.primary}>{inv.invoiceNumber || inv.referenceNumber || 'Invoice'}</AppText>
                    <AppText variant="caption" muted>{inv.packageName || inv.membershipType || 'Membership Invoice'}</AppText>
                  </View>
                  <Badge label={st} tone={statusTone(st)} />
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                  <AppText variant="heading" color={c.primary}>{fmtCurrency(inv.totalAmount)}</AppText>
                  <AppText variant="caption" muted>Date: {fmtDate(inv.invoiceDate)}</AppText>
                </View>

                {typeof inv.balanceDue === 'number' && inv.balanceDue > 0 ? (
                  <AppText variant="caption" color={c.danger}>Balance due: {fmtCurrency(inv.balanceDue)}</AppText>
                ) : null}

                {pdf ? (
                  <View style={{ marginTop: spacing.xs }}>
                    <Button title="View invoice PDF" icon="document-outline" variant="secondary" size="md" onPress={() => void Linking.openURL(pdf)} />
                  </View>
                ) : null}
              </Card>
            );
          })
        )
      ) : payQ.isLoading ? (
        <><Skeleton height={100} /><Skeleton height={100} /></>
      ) : payQ.isError ? (
        <ErrorState message="Could not load payment history." onRetry={() => void payQ.refetch()} />
      ) : (payQ.data ?? []).length === 0 ? (
        <EmptyState icon="card-outline" title="No payments yet" body="Your online payment transactions will appear here." />
      ) : (
        payQ.data!.map((p) => (
          <Card key={p._id} style={{ gap: spacing.xs }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <AppText variant="bodyStrong" color={c.primary}>{p.purpose || p.category || 'Payment'}</AppText>
                <AppText variant="caption" color={c.link}>{p.paymentId || p.razorpayPaymentId || p.orderId || p._id}</AppText>
              </View>
              <Badge label={p.status || 'Unknown'} tone={statusTone(p.status)} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
              <AppText variant="heading" color={c.primary}>{fmtCurrency(p.amount, p.currency || 'INR')}</AppText>
              <AppText variant="caption" muted>{fmtDate(p.createdAt)}</AppText>
            </View>
            {p.method ? <AppText variant="caption" muted>Method: {p.method}</AppText> : null}
          </Card>
        ))
      )}
    </Screen>
  );
}
