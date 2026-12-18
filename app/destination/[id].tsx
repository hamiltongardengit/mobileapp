import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AppText,
  Badge,
  Card,
  ErrorState,
  FormError,
  FormSuccess,
  Loading,
  PrimaryButton,
  SecondaryButton,
  TextField,
} from '@/components/ui';
import { useDestination, useDestinationReviews } from '@/hooks/queries';
import { destinationsApi, AppError } from '@/services/api';
import { qk } from '@/services/api/queryKeys';
import { useAuth } from '@/stores/authStore';
import { useDiscovery } from '@/stores/wishlistStore';
import { useTheme, spacing, radius } from '@/theme';
import { paths } from '@/navigation/paths';

export default function DestinationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const destId = String(id);
  const router = useRouter();
  const qc = useQueryClient();
  const c = useTheme();
  const { width } = useWindowDimensions();
  const signedIn = useAuth((s) => s.status === 'signedIn');
  const { wishlist, toggleWishlist, recordViewed } = useDiscovery();

  const q = useDestination(destId);
  const reviewsQ = useDestinationReviews(destId);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);
  const [reviewErr, setReviewErr] = useState<string | null>(null);

  useEffect(() => {
    if (q.data) {
      void recordViewed(q.data);
    }
  }, [q.data, recordViewed]);

  const submitReview = useMutation({
    mutationFn: () => destinationsApi.submitDestinationReview(destId, { rating, comment: comment.trim() }),
    onSuccess: () => {
      setComment('');
      setReviewErr(null);
      setReviewMsg('Thank you. Your review has been submitted for approval.');
      void qc.invalidateQueries({ queryKey: qk.destinations.reviews(destId) });
    },
    onError: (e) => {
      setReviewMsg(null);
      setReviewErr(e instanceof AppError ? e.message : 'Could not submit review.');
    },
  });

  if (q.isLoading) return <Loading />;
  if (q.isError || !q.data) return <ErrorState message="Could not load this destination." onRetry={() => void q.refetch()} />;
  const d = q.data;
  const photos = (d.images ?? []).filter((i) => i.url);
  const place = [d.address, d.location, d.country].filter(Boolean).join(', ');
  const approvedReviews = (reviewsQ.data ?? []).filter((r) => r.status === 'approved' || !r.status);
  const saved = wishlist.some((w) => w._id === d._id);

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingBottom: spacing.xxxl }}>
      {/* Clean Photo Gallery (no gradient overlay) */}
      <View style={{ height: 280, backgroundColor: c.surfaceAlt }}>
        {photos.length > 0 ? (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / Math.max(width, 1));
              setPhotoIndex(idx);
            }}
          >
            {photos.map((p, i) => (
              <Image key={i} source={{ uri: p.url }} style={{ width, height: 280 }} contentFit="cover" transition={200} accessibilityIgnoresInvertColors />
            ))}
          </ScrollView>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xs }}>
            <Ionicons name="image-outline" size={34} color={c.textMuted} />
            <AppText variant="caption" muted>Photography pending</AppText>
          </View>
        )}

        {photos.length > 1 ? (
          <View style={{ position: 'absolute', bottom: spacing.md, right: spacing.md, backgroundColor: c.surface, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.md, borderWidth: 1, borderColor: c.border }}>
            <AppText variant="caption" color={c.text}>{photoIndex + 1} / {photos.length}</AppText>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          onPress={() => void toggleWishlist(d)}
          style={{
            position: 'absolute',
            top: spacing.md,
            right: spacing.md,
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: c.surface,
            borderWidth: 1,
            borderColor: c.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={21} color={saved ? c.danger : c.text} />
        </Pressable>
      </View>

      <View style={{ padding: spacing.lg, gap: spacing.md }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {d.category ? <Badge label={d.category} tone={d.category.toLowerCase() === 'international' ? 'primary' : 'info'} /> : null}
          {d.hotelCategory ? <Badge label={d.hotelCategory} tone="gold" /> : null}
        </View>

        <AppText variant="display" accessibilityRole="header">{d.name}</AppText>

        {place ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="location-outline" size={16} color={c.primary} />
            <AppText muted style={{ flex: 1 }}>{place}</AppText>
          </View>
        ) : null}

        {d.description ? (
          <Card style={{ gap: spacing.xs }}>
            <AppText variant="eyebrow" muted>About this destination</AppText>
            <AppText>{d.description.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim()}</AppText>
          </Card>
        ) : null}

        {d.roomTypes?.length ? (
          <Card style={{ gap: spacing.xs }}>
            <AppText variant="eyebrow" muted>Available room categories</AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
              {d.roomTypes.map((rt) => (
                <Badge key={rt} label={rt} tone="info" />
              ))}
            </View>
          </Card>
        ) : null}

        <View style={{ gap: spacing.sm }}>
          {signedIn ? (
            <PrimaryButton title="Request a Stay" icon="bed-outline" onPress={() => router.push(paths.bookingNew(d.name))} />
          ) : (
            <>
              <PrimaryButton title="Membership & Travel Enquiry" icon="mail-outline" onPress={() => router.push(paths.enquiry)} />
              <SecondaryButton title="Member Login to Request Stay" icon="log-in-outline" onPress={() => router.push(paths.login)} />
            </>
          )}
        </View>

        {signedIn ? (
          <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
            <AppText variant="heading" color={c.text}>Member reviews</AppText>
            {approvedReviews.length === 0 ? (
              <Card tone="alt"><AppText variant="caption" muted>No member reviews published yet for this destination.</AppText></Card>
            ) : (
              approvedReviews.map((rev, idx) => (
                <Card key={rev._id || idx} style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <AppText variant="label">{rev.createdBy || 'Member'}</AppText>
                    <Badge label={`${rev.rating}/5`} tone="gold" />
                  </View>
                  {rev.comment ? <AppText variant="caption">{rev.comment}</AppText> : null}
                </Card>
              ))
            )}

            <Card style={{ gap: spacing.sm }}>
              <AppText variant="label">Share your experience</AppText>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Pressable key={star} onPress={() => setRating(star)} accessibilityLabel={`${star} stars`}>
                    <Ionicons name={star <= rating ? 'star' : 'star-outline'} size={26} color={star <= rating ? c.gold : c.textMuted} />
                  </Pressable>
                ))}
              </View>
              <TextField
                label="Comment"
                placeholder="Share your experience at this destination..."
                multiline
                style={{ minHeight: 76, textAlignVertical: 'top', paddingTop: 10 }}
                value={comment}
                onChangeText={setComment}
              />
              <FormError message={reviewErr} />
              <FormSuccess message={reviewMsg} />
              <SecondaryButton
                title="Submit review"
                size="md"
                onPress={() => submitReview.mutate()}
                loading={submitReview.isPending}
                disabled={!comment.trim()}
              />
            </Card>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}
