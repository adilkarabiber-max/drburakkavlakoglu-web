import { redirect } from 'next/navigation';

// Self sign-up with e-mail is closed: accounts are created in Admin → Kullanıcılar with a username.
export default function Register() {
  redirect('/admin/login');
}
