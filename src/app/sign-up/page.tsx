"use client";

import { AuthShell, Button, Form, FormField, Link } from "@/components";
import { useSignUp } from "./useSignUp";

const SignUp = () => {
  const { methods, handleSubmit } = useSignUp();
  const { isSubmitting } = methods.formState;

  return (
    <AuthShell
      title="Criar conta"
      subtitle="Você vai receber um código por e-mail para confirmar."
      footer={
        <>
          Já tem conta? <Link href="/sign-in">Entrar</Link>
        </>
      }
    >
      <Form methods={methods} handleSubmit={handleSubmit}>
        <FormField label="Nome" name="name" type="text" required />
        <FormField
          label="Telefone"
          name="phone"
          type="tel"
          placeholder="+55 (48) 99999-9999"
          required
        />
        <FormField
          label="E-mail"
          name="email"
          type="email"
          placeholder="nome@email.com"
          required
        />
        <FormField label="Senha" name="password" type="password" required />
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Criando…" : "Criar conta"}
        </Button>
      </Form>
    </AuthShell>
  );
};

export default SignUp;
