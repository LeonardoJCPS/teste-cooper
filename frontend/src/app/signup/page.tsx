import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { AuthLayout } from "@/components/AuthLayout";

export default function SignupPage() {
  return (
    <AuthLayout
      visualTitle="Junte-se ao Coopers"
      visualDescription="Crie sua conta e comece a gerenciar suas tarefas de forma simples."
    >
      <Suspense fallback={<p role="status">Carregando...</p>}>
        <AuthForm mode="signup" />
      </Suspense>
    </AuthLayout>
  );
}
