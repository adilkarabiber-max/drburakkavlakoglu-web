import { redirect } from 'next/navigation';

// Before/after management was removed from the admin panel.
export default function BeforeAfterAdmin() {
  redirect('/admin');
}
