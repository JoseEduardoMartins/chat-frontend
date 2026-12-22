"use client";

import { AuthShell, Button, Form, FormField, Link } from "@/components";
import { useSignIn } from "./useSignIn";

const SignIn = () => {
  const { methods, handleSubmit } = useSignIn();
  const { isSubmitting } = methods.formState;

  return (
    <AuthShell
      title="Entrar"
      subtitle="Converse em salas públicas ou no privado."
      footer={
        <>
          Ainda não tem conta? <Link href="/sign-up">Criar conta</Link>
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
        <FormField label="Senha" name="password" type="password" required />
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Entrando…" : "Entrar"}
        </Button>
      </Form>
    </AuthShell>
  );
};

export default SignIn;
