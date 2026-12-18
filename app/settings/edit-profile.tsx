import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { AppText, Button, Card, ErrorState, FormError, FormSuccess, Loading, Screen, TextField } from '@/components/ui';
import { useProfile } from '@/hooks/queries';
import { memberApi, AppError } from '@/services/api';
import { qk } from '@/services/api/queryKeys';
import type { User } from '@/schemas/api';
import { spacing } from '@/theme';

function EditProfileForm({ initial }: { initial: User }) {
  const router = useRouter();
  const qc = useQueryClient();

  const [firstname, setFirstname] = useState(initial.firstname ?? '');
  const [lastname, setLastname] = useState(initial.lastname ?? '');
  const [contactNumber, setContactNumber] = useState(initial.contactNumber ?? '');
  const [address, setAddress] = useState(initial.address ?? '');
  const [city, setCity] = useState(initial.city ?? '');
  const [state, setState] = useState(initial.state ?? '');
  const [zip, setZip] = useState(initial.zip ? String(initial.zip) : '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setErr(null);
    setOk(null);
    try {
      await memberApi.updateProfile({
        firstname: firstname.trim(),
        lastname: lastname.trim(),
        contactNumber: contactNumber.trim(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        ...(zip.trim() ? { zip: Number(zip.trim()) || zip.trim() } : {}),
      });
      await qc.invalidateQueries({ queryKey: qk.profile() });
      setOk('Your profile details have been updated.');
      setTimeout(() => router.back(), 600);
    } catch (e) {
      setErr(e instanceof AppError ? e.message : 'Could not update your profile.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Card style={{ gap: spacing.md }}>
        <AppText muted>Update your personal contact details. Membership tier & number are managed by MRD.</AppText>
        <TextField label="First name" value={firstname} onChangeText={setFirstname} />
        <TextField label="Last name" value={lastname} onChangeText={setLastname} />
        <TextField label="Contact number" keyboardType="phone-pad" value={contactNumber} onChangeText={setContactNumber} />
        <TextField label="Address" value={address} onChangeText={setAddress} />
        <TextField label="City" value={city} onChangeText={setCity} />
        <TextField label="State" value={state} onChangeText={setState} />
        <TextField label="Postal / ZIP code" keyboardType="number-pad" value={zip} onChangeText={setZip} />
        <FormError message={err} />
        <FormSuccess message={ok} />
        <Button title="Save changes" icon="checkmark-outline" onPress={save} loading={busy} />
      </Card>
    </Screen>
  );
}

export default function EditProfile() {
  const q = useProfile();
  if (q.isLoading) return <Loading />;
  if (q.isError || !q.data) return <ErrorState message="Could not load profile." onRetry={() => void q.refetch()} />;
  return <EditProfileForm key={q.data._id} initial={q.data} />;
}
