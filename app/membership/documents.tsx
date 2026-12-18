import React, { useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Screen, AppText, Badge, Button, Card, EmptyState, ErrorState, FormError, FormSuccess, Skeleton, TextField } from '@/components/ui';
import { useMyDocuments, useProfile } from '@/hooks/queries';
import { documentsApi, UploadFilePayload, AppError } from '@/services/api';
import { qk } from '@/services/api/queryKeys';
import { useTheme, spacing } from '@/theme';

function kycTone(status?: string): 'success' | 'warning' | 'danger' | 'neutral' {
  const s = (status || '').toUpperCase();
  if (s === 'VERIFIED') return 'success';
  if (s === 'PENDING') return 'warning';
  if (s === 'REJECTED') return 'danger';
  return 'neutral';
}

export default function DocumentsAndKyc() {
  const c = useTheme();
  const qc = useQueryClient();
  const profileQ = useProfile();
  const docsQ = useMyDocuments();

  const [docType, setDocType] = useState('Aadhaar Card');
  const [docNumber, setDocNumber] = useState('');
  const [picked, setPicked] = useState<UploadFilePayload | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const pickFile = async () => {
    setErr(null);
    const res = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
    if (!res.canceled && res.assets[0]) {
      const a = res.assets[0];
      setPicked({ uri: a.uri, name: a.name || 'document.pdf', mimeType: a.mimeType || 'application/pdf' });
    }
  };

  const pickPhoto = async () => {
    setErr(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { setErr('Photo library permission is required to select an ID image.'); return; }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
    if (!res.canceled && res.assets[0]) {
      const a = res.assets[0];
      setPicked({ uri: a.uri, name: a.fileName || `kyc_${Date.now()}.jpg`, mimeType: a.mimeType || 'image/jpeg' });
    }
  };

  const uploadKyc = useMutation({
    mutationFn: () => {
      if (!picked) throw new Error('Select a file first');
      return documentsApi.uploadKycDocument({
        documentType: docType.trim(),
        documentNumber: docNumber.trim(),
        file: picked,
      });
    },
    onSuccess: () => {
      setPicked(null);
      setDocNumber('');
      setErr(null);
      setMsg('KYC document uploaded. Verification status is now PENDING.');
      void qc.invalidateQueries({ queryKey: qk.documents() });
      void qc.invalidateQueries({ queryKey: qk.profile() });
    },
    onError: (e) => {
      setMsg(null);
      setErr(e instanceof AppError ? e.message : 'Upload failed. Check file size and format.');
    },
  });

  const removeDoc = useMutation({
    mutationFn: (id: string) => documentsApi.deleteDocument(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: qk.documents() }),
    onError: (e) => setErr(e instanceof AppError ? e.message : 'Could not delete document.'),
  });

  const openDocument = async (id: string, fallbackUrl?: string) => {
    try {
      const d = await documentsApi.getDocumentDownloadUrl(id);
      if (d.url) await Linking.openURL(d.url);
    } catch {
      if (fallbackUrl) await Linking.openURL(fallbackUrl);
      else setErr('Could not open document.');
    }
  };

  const kycStatus = profileQ.data?.kycStatus || 'NOT_SUBMITTED';
  const agreementUrl = profileQ.data?.agreement?.url;

  return (
    <Screen onRefresh={() => { void docsQ.refetch(); void profileQ.refetch(); }} refreshing={docsQ.isRefetching}>
      <Card style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText variant="heading" color={c.primary}>KYC Verification</AppText>
          <Badge label={kycStatus} tone={kycTone(kycStatus)} />
        </View>
        {agreementUrl ? (
          <Button
            title="View signed membership agreement"
            icon="document-text-outline"
            variant="secondary"
            size="md"
            onPress={() => void Linking.openURL(agreementUrl)}
          />
        ) : null}
      </Card>

      <Card style={{ gap: spacing.md }}>
        <AppText variant="heading" color={c.primary}>Upload KYC document</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {['Aadhaar Card', 'Passport', 'PAN Card', 'Driving License'].map((t) => (
            <Button key={t} title={t} variant={docType === t ? 'primary' : 'secondary'} size="md" onPress={() => setDocType(t)} />
          ))}
        </View>
        <TextField label="ID / Document number" placeholder="Enter ID number" value={docNumber} onChangeText={setDocNumber} />

        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button title="Choose PDF / File" icon="document-attach-outline" variant="secondary" size="md" style={{ flex: 1 }} onPress={() => void pickFile()} />
          <Button title="Choose Photo" icon="image-outline" variant="secondary" size="md" style={{ flex: 1 }} onPress={() => void pickPhoto()} />
        </View>

        {picked ? (
          <Card tone="info" style={{ padding: spacing.sm }}>
            <AppText variant="caption" color={c.info}>Selected: {picked.name}</AppText>
          </Card>
        ) : null}

        <FormError message={err} />
        <FormSuccess message={msg} />
        <Button
          title="Submit KYC document"
          icon="cloud-upload-outline"
          onPress={() => uploadKyc.mutate()}
          loading={uploadKyc.isPending}
          disabled={!picked || !docType.trim() || !docNumber.trim()}
        />
      </Card>

      <AppText variant="heading" color={c.primary}>My Documents</AppText>
      {docsQ.isLoading ? (
        <><Skeleton height={90} /><Skeleton height={90} /></>
      ) : docsQ.isError ? (
        <ErrorState message="Could not load your documents." onRetry={() => void docsQ.refetch()} />
      ) : (docsQ.data ?? []).length === 0 ? (
        <EmptyState icon="folder-open-outline" title="No documents uploaded" body="Uploaded KYC IDs and shared agreements appear here." />
      ) : (
        docsQ.data!.map((doc) => {
          const vStatus = doc.kycMetadata?.verificationStatus || doc.verificationStatus;
          return (
            <Card key={doc._id} style={{ gap: spacing.xs }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong" color={c.primary}>{doc.originalFileName || 'Document'}</AppText>
                  <AppText variant="caption" muted>{doc.categoryLabel || doc.category || 'Member document'}</AppText>
                </View>
                {vStatus ? <Badge label={vStatus} tone={kycTone(vStatus)} /> : null}
              </View>
              {doc.kycMetadata?.reviewNotes ? (
                <AppText variant="caption" color={c.warning}>Note: {doc.kycMetadata.reviewNotes}</AppText>
              ) : null}
              <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
                <Button title="Open" icon="open-outline" variant="secondary" size="md" style={{ flex: 1 }} onPress={() => void openDocument(doc._id, doc.previewUrl || doc.downloadUrl)} />
                <Button
                  title="Delete"
                  icon="trash-outline"
                  variant="danger"
                  size="md"
                  onPress={() =>
                    Alert.alert('Delete document', `Remove ${doc.originalFileName || 'this file'}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => removeDoc.mutate(doc._id) },
                    ])
                  }
                />
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}
