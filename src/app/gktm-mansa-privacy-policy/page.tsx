import type { Metadata } from 'next';
import Link from 'next/link';
import { GktmPolicyShell, GktmContact, GktmRetentionNotice, gktmEmail } from '@/components/legal/gktm-policy';

export const metadata: Metadata = {
  title: 'Privacy Policy — Guru Kripa | GKTM Mansa',
  description: 'How Gravity For AI processes and protects GKTM Mansa (Guru Kripa) account information, carpenter points and deletion requests.',
  alternates: { canonical: 'https://gravityforai.com/gktm-mansa-privacy-policy' },
};

export default function GktmPrivacyPolicyPage() {
  return <GktmPolicyShell title="Privacy Policy — Guru Kripa">
    <section><h2>About the app</h2><p><strong>GKTM Mansa</strong>, also known as <strong>Guru Kripa</strong>, is a carpenter points-tracking application for the Guru Kripa Timber Store programme in Mansa. The legal programme operator and Google Play publisher is <strong>Gravity For AI</strong>.</p><p>This policy covers the app and its account and programme services. Visiting this website is also covered by the <Link href="/privacy-policy">Gravity For AI website privacy policy</Link>.</p></section>
    <section><h2>Information we process</h2><ul>
      <li><strong>Account details:</strong> your name, registered mobile number, address, account identifier and profile creation/update times.</li>
      <li><strong>Programme records:</strong> points balances and transactions, applicable offers, gift eligibility and reward history, programme-list membership, and related administrative records.</li>
      <li><strong>Support information:</strong> your email address and the information you send when contacting us or requesting correction or deletion. Email is not required for the app’s mobile-number sign-in.</li>
      <li><strong>Sign-in and technical information:</strong> Firebase processes authentication information, IP addresses and user-agent/device information to provide sign-in, security and abuse prevention. App errors and service operations may generate diagnostic logs.</li>
      <li><strong>On-device information:</strong> saved sign-in state, mobile number and account identifier, session timestamps, language preferences and OTP-request counters. Android backup settings may create copies of local app data.</li>
    </ul></section>
    <section><h2>How we use information</h2><p>We use information to verify and identify users, support sign-in, maintain accurate points and rewards records, administer applicable offers, help authorised staff manage the programme, prevent misuse and respond to support, correction and deletion requests.</p></section>
    <section><h2>Access and service providers</h2><p>Authorised programme administrators can access the account and programme information needed to manage participants, points and offers. Access is restricted according to the user’s role.</p><ul>
      <li><strong>Google Firebase Authentication:</strong> mobile-number verification and SMS/OTP sign-in. Google processes phone numbers and authentication/security information. Google also uses phone numbers submitted for authentication for spam and abuse prevention across its services, as explained in <a href="https://firebase.google.com/docs/auth/android/phone-auth" target="_blank" rel="noopener noreferrer">Firebase’s phone authentication documentation</a>.</li>
      <li><strong>Google Cloud Firestore:</strong> cloud storage and synchronisation of account profiles, points, offers and programme records.</li>
      <li><strong>Android/Google backup services:</strong> device backups where enabled in your device settings.</li>
    </ul><p>Providers process information to deliver these services under their applicable terms and privacy policies. Information may also be disclosed where required by law.</p></section>
    <section><h2>Security</h2><p>The app uses Firebase phone verification and authenticated database access. Firestore access rules restrict which accounts can read or change programme information. Communications with Firebase use encrypted network connections. These controls reduce risk, but no system can guarantee absolute security. Never share your sign-in OTP with someone claiming to be support.</p></section>
    <section><h2>Retention and deletion</h2><p>We retain account and programme information while your account remains active to provide the points programme. Support correspondence is kept only as needed to resolve your request. You can request account deletion at any time.</p><GktmRetentionNotice /></section>
    <section><h2>Your choices</h2><p>To request correction or deletion, email <a href={`mailto:${gktmEmail}`}>{gktmEmail}</a>. The <Link href="/gktm-mansa-delete-account">account and data deletion page</Link> provides the exact steps, information deleted, timeframe and backup exceptions. We verify account ownership before processing a request. The email route works without access to the app.</p></section>
    <section><h2>Intended users</h2><p>The app is intended for participating carpenters and authorised programme administrators aged <strong>18 or older</strong>. It is not intended for children. If you believe a child has provided personal information, contact us so we can review and remove it.</p></section>
    <section><h2>Policy updates</h2><p>Changes to this policy will be published here with an updated effective date.</p></section>
    <section><h2>Contact</h2><GktmContact /></section>
  </GktmPolicyShell>;
}
