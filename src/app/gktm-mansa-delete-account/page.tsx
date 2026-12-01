import type { Metadata } from 'next';
import { GktmPolicyShell, GktmContact, GktmRetentionNotice, gktmDeletionMail, gktmEmail } from '@/components/legal/gktm-policy';

export const metadata: Metadata = {
  title: 'Guru Kripa — Account and Data Deletion | GKTM Mansa',
  description: 'Request deletion of your GKTM Mansa (Guru Kripa) account, profile and gift points through Gravity For AI support.',
  alternates: { canonical: 'https://gravityforai.com/gktm-mansa-delete-account' },
};

export default function GktmDeleteAccountPage() {
  return <GktmPolicyShell title="Guru Kripa — Account and Data Deletion">
    <section><h2>Request deletion of your account</h2>
      <p>This page is for <strong>GKTM Mansa (Guru Kripa)</strong>, the carpenter points programme operated and published by <strong>Gravity For AI</strong>. You can request deletion without installing the app or signing in to this website.</p>
      <ol className="mt-4 list-decimal pl-6 space-y-3">
        <li>Email <a href={gktmDeletionMail}>{gktmEmail}</a> with the subject <strong>“Guru Kripa account deletion”</strong>. “Delete Account — GKTM Mansa” is also accepted.</li>
        <li>Include your <strong>registered mobile number</strong> and name so we can identify the correct account. Clearly request deletion of your account and associated personal information.</li>
        <li>We will contact you to verify ownership through your registered mobile number before processing the request. <strong>Do not email passwords or OTPs.</strong></li>
        <li>Once ownership is verified, we will complete deletion within <strong>7 business days</strong> and send you confirmation.</li>
      </ol>
      <a href={gktmDeletionMail} className="mt-6 inline-flex rounded-lg bg-[#122C57] px-5 py-3 font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Email an account deletion request</a>
      <p className="text-sm text-[#6B7280]">This button opens your email app. Review and send the email to submit the request. If it does not open, email the address above directly. If you no longer have your registered number, explain that in your email so support can discuss another way to verify ownership.</p>
    </section>
    <section><h2>Information deleted</h2><ul>
      <li>Your sign-in account and profile: name, registered phone number, address and associated account identifiers.</li>
      <li>Your accumulated gift points balance and linked points transactions, rewards and programme history.</li>
      <li>Your account’s links to programme lists, offer eligibility and related identifiable programme records.</li>
    </ul><p>Deletion is permanent. Deleted points and programme history cannot be restored or used to claim rewards afterward.</p></section>
    <section><h2>Timeframe, retained information and backups</h2><GktmRetentionNotice /></section>
    <section><h2>Contact</h2><GktmContact /></section>
  </GktmPolicyShell>;
}
