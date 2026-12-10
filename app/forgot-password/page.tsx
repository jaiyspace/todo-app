import { PasswordForm } from "../PasswordForm";
import { requestReset } from "../auth-actions";

export default function Page() {
  return <PasswordForm mode="request" action={requestReset} />;
}
