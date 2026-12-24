"use client";

import { AuthShell, Button, Form, FormField, Link } from "@/components";
import { toastErrors } from "@/config/http";
import { forgotPasswordRequest } from "@/services/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({
  email: z
    .string({ message: "Informe o e-mail da conta" })
    .email({ message: "E-mail inválido" }),
});

type ForgotPasswordType = z.infer<typeof schema>;

export default function ForgotPassword() {
  const router = useRouter();
  const methods = useForm<ForgotPasswordType>({ resolver: zodResolver(schema) });
  const { isSubmitting } = methods.formState;

  const handleSubmit = async ({ email }: ForgotPasswordType) => {
    try {
      await forgotPasswordRequest(email);
      router.push(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (error) {
      toastErrors(error);
    }
  };

  return (
    <AuthShell
      title="Esqueci minha senha"
      subtitle="Mandamos um código para o seu e-mail para você criar uma senha nova."
      footer={
        <>
          Lembrou? <Link href="/sign-in">Entrar</Link>
        </>
      }
    >
      <Form methods={methods} handleSubmit={handleSubmit}>
        <FormField
          label="E-mail"
          name="email"
          type="email"
          placeholder="nome@email.com"
          required
        />
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Enviando…" : "Enviar código"}
        </Button>
      </Form>
    </AuthShell>
  );
}
