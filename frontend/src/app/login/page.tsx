import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { AuthLayout } from "@/components/AuthLayout";

export default function LoginPage() {
  return (
    <AuthLayout
      visualTitle="Be a good cooper"
      visualDescription="Organize suas tarefas e mantenha o foco no que realmente importa."
    >
      <Suspense fallback={<p role="status">Carregando...</p>}>
        <AuthForm mode="login" />
      </Suspense>
    </AuthLayout>
  );
}
