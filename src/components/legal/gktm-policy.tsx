import Link from 'next/link';
import type { ReactNode } from 'react';

export const gktmEmail = 'contact@gravityforai.com';
export const gktmDeletionMail = 'mailto:contact@gravityforai.com?subject=Guru%20Kripa%20account%20deletion&body=Please%20delete%20my%20GKTM%20Mansa%20%28Guru%20Kripa%29%20account%20and%20associated%20personal%20information.%0A%0ARegistered%20mobile%20number%3A%20%0AName%3A%20';

export function GktmPolicyShell({ title, children }: { title: string; children: ReactNode }) {
  return <article className="mx-auto max-w-3xl px-5 py-12 sm:py-16 text-[#122C57]">
    <p className="text-sm font-medium text-[#6B7280]">GKTM Mansa · Guru Kripa · Gravity For AI</p>
    <h1 className="mt-3 font-serif text-3xl sm:text-4xl leading-tight">{title}</h1>
    <p className="mt-4 text-sm text-[#6B7280]">Effective date: 1 December 2026</p>
    <nav aria-label="App privacy and account help" className="mt-6 flex flex-wrap gap-4 text-sm underline underline-offset-4">
      <Link href="/gktm-mansa-privacy-policy">Privacy policy</Link>
      <Link href="/gktm-mansa-delete-account">Account and data deletion</Link>
    </nav>
    <div className="mt-9 space-y-8 leading-relaxed [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-2xl [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mt-2 [&_a]:underline [&_a]:underline-offset-4">{children}</div>
  </article>;
}

export function GktmRetentionNotice() {
  return <>
    <p>After ownership verification, we complete deletion within 7 business days. We delete your Firebase sign-in account and remove your profile, accumulated gift points balance and linked programme records from the active systems managed by Gravity For AI. We retain no copies of those account or programme records in our active systems afterward.</p>
    <p>Provider and device copies have separate retention periods. <a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener noreferrer">Firebase Authentication’s privacy documentation</a> states that authentication data is removed from its live and backup systems within 180 days after the developer initiates deletion; authentication IP logs are kept for a few weeks. Other provider security logs and backups follow the provider’s applicable retention settings and policies. Our 7-business-day deadline does not mean every provider backup is erased within that period.</p>
    <p>The Android app enables device backup. Copies saved on your phone or in your Android/Google backup are controlled by your device and backup settings and may remain until you remove them. After receiving confirmation, clear the app’s local storage or uninstall it, and manage any saved device backup in your Android/Google backup settings. Uninstalling the app alone does not delete your account on our service.</p>
  </>;
}

export function GktmContact() {
  return <address className="not-italic rounded-xl border border-[#E4E2DC] bg-[#F7F5F0] p-5">
    <p><strong>Responsible business and programme operator:</strong> Gravity For AI</p>
    <p><strong>Published by:</strong> Gravity For AI</p>
    <p><strong>Privacy and support:</strong> <a href={`mailto:${gktmEmail}`}>{gktmEmail}</a></p>
    <p><strong>Contact address:</strong> Raman Cinema Road, Near HDFC Bank, Mansa, Punjab, India</p>
  </address>;
}
