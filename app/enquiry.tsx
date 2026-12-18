import React, { useState } from 'react';
import { View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormError, FormSuccess, Screen, AppText, Button, Card, TextField } from '@/components/ui';
import { enquiriesApi, AppError } from '@/services/api';
import { spacing } from '@/theme';

const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(50),
  email: z.string().trim().email('Enter a valid email'),
  mobile: z.string().trim().regex(/^[0-9+\-\s]{8,15}$/, 'Enter a valid mobile number'),
  currentCity: z.string().trim().min(1, 'Enter your city').max(50),
  age: z.string().regex(/^\d{2,3}$/, 'Enter your age').refine((v) => Number(v) >= 18, 'You must be 18 or older'),
  message: z.string().max(500, 'Keep it under 500 characters').optional(),
});
type EnquiryForm = z.infer<typeof enquirySchema>;

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: z.string().trim().email('Enter a valid email'),
  subject: z.string().trim().min(3, 'Enter a subject').max(120),
  message: z.string().trim().min(5, 'Enter your message').max(1500),
});
type ContactForm = z.infer<typeof contactSchema>;

export default function Enquiry() {
  const [tab, setTab] = useState<'enquiry' | 'contact'>('enquiry');
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enquiryForm = useForm<EnquiryForm>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: '', email: '', mobile: '', currentCity: '', age: '', message: '' },
  });

  const contactForm = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  });

  const submitEnquiry = enquiryForm.handleSubmit(async (v) => {
    setError(null);
    setDoneMsg(null);
    try {
      await enquiriesApi.submitEnquiry({ ...v, age: Number(v.age), message: v.message || undefined });
      setDoneMsg('Your membership enquiry has been received. Our membership team will contact you shortly.');
      enquiryForm.reset();
    } catch (e) {
      setError(e instanceof AppError ? e.message : 'Could not send your enquiry.');
    }
  });

  const submitContact = contactForm.handleSubmit(async (v) => {
    setError(null);
    setDoneMsg(null);
    try {
      await enquiriesApi.submitContactMessage(v);
      setDoneMsg('Your support message has been sent. Our desk will reply to your email shortly.');
      contactForm.reset();
    } catch (e) {
      setError(e instanceof AppError ? e.message : 'Could not send your message.');
    }
  });

  return (
    <Screen constrain>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button
          title="Membership enquiry"
          variant={tab === 'enquiry' ? 'primary' : 'secondary'}
          size="md"
          style={{ flex: 1 }}
          onPress={() => { setTab('enquiry'); setError(null); setDoneMsg(null); }}
        />
        <Button
          title="Contact support"
          variant={tab === 'contact' ? 'primary' : 'secondary'}
          size="md"
          style={{ flex: 1 }}
          onPress={() => { setTab('contact'); setError(null); setDoneMsg(null); }}
        />
      </View>

      <FormSuccess message={doneMsg} />

      {tab === 'enquiry' ? (
        <Card style={{ gap: spacing.md }}>
          <AppText muted>Interested in Hamilton Garden Holiday Membership? Tell us about yourself.</AppText>
          <Controller control={enquiryForm.control} name="name" render={({ field }) => (
            <TextField label="Full name" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={enquiryForm.formState.errors.name?.message} />
          )} />
          <Controller control={enquiryForm.control} name="email" render={({ field }) => (
            <TextField label="Email" keyboardType="email-address" autoCapitalize="none" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={enquiryForm.formState.errors.email?.message} />
          )} />
          <Controller control={enquiryForm.control} name="mobile" render={({ field }) => (
            <TextField label="Mobile number" keyboardType="phone-pad" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={enquiryForm.formState.errors.mobile?.message} />
          )} />
          <Controller control={enquiryForm.control} name="currentCity" render={({ field }) => (
            <TextField label="Current city" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={enquiryForm.formState.errors.currentCity?.message} />
          )} />
          <Controller control={enquiryForm.control} name="age" render={({ field }) => (
            <TextField label="Age" keyboardType="number-pad" maxLength={3} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={enquiryForm.formState.errors.age?.message} />
          )} />
          <Controller control={enquiryForm.control} name="message" render={({ field }) => (
            <TextField label="Message (optional)" multiline style={{ minHeight: 88, textAlignVertical: 'top', paddingTop: 12 }} value={field.value ?? ''} onChangeText={field.onChange} onBlur={field.onBlur} error={enquiryForm.formState.errors.message?.message} />
          )} />
          <FormError message={error} />
          <Button title="Send enquiry" icon="send-outline" onPress={submitEnquiry} loading={enquiryForm.formState.isSubmitting} />
        </Card>
      ) : (
        <Card style={{ gap: spacing.md }}>
          <AppText muted>Have a general question or feedback? Send a direct note to our team.</AppText>
          <Controller control={contactForm.control} name="name" render={({ field }) => (
            <TextField label="Your name" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={contactForm.formState.errors.name?.message} />
          )} />
          <Controller control={contactForm.control} name="email" render={({ field }) => (
            <TextField label="Email" keyboardType="email-address" autoCapitalize="none" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={contactForm.formState.errors.email?.message} />
          )} />
          <Controller control={contactForm.control} name="subject" render={({ field }) => (
            <TextField label="Subject" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={contactForm.formState.errors.subject?.message} />
          )} />
          <Controller control={contactForm.control} name="message" render={({ field }) => (
            <TextField label="Message" multiline style={{ minHeight: 110, textAlignVertical: 'top', paddingTop: 12 }} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={contactForm.formState.errors.message?.message} />
          )} />
          <FormError message={error} />
          <Button title="Send message" icon="send-outline" onPress={submitContact} loading={contactForm.formState.isSubmitting} />
        </Card>
      )}
    </Screen>
  );
}
