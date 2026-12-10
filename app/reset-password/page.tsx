import { PasswordForm } from "../PasswordForm";
import { updatePassword } from "../auth-actions";

export default function Page() {
  return <PasswordForm mode="update" action={updatePassword} />;
}
