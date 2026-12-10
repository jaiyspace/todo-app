import { AuthForm } from "../AuthForm";
import { login } from "../auth-actions";

export default function Page() {
  return <AuthForm mode="login" action={login} />;
}
