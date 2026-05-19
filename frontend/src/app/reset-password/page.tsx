import { Suspense } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      visualTitle="Nova senha"
      visualDescription="Defina uma senha forte para manter sua conta protegida."
    >
      <Suspense fallback={<p role="status">Carregando...</p>}>
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}
