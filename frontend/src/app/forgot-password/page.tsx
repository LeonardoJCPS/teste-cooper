import { AuthLayout } from "@/components/AuthLayout";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      visualTitle="Recupere o acesso"
      visualDescription="Enviaremos um link seguro para o e-mail cadastrado na sua conta."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
