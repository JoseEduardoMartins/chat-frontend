"use client";

import { AuthShell, Button, Form, FormField, Link } from "@/components";
import { Suspense } from "react";
import { useConfirmSignUp } from "./useConfirmSignUp";

const ConfirmSignUpForm = () => {
  const { methods, handleSubmit, email } = useConfirmSignUp();
  const { isSubmitting } = methods.formState;

  return (
    <AuthShell
      title="Confirme seu e-mail"
      subtitle={
        email ? (
          <>
            Digite o código de 6 dígitos enviado para{" "}
            <strong className="text-fg">{email}</strong>.
          </>
        ) : (
          "Digite o e-mail do cadastro e o código de 6 dígitos que você recebeu."
        )
      }
      footer={
        <>
          Já confirmou? <Link href="/sign-in">Entrar</Link>
        </>
      }
    >
      <Form methods={methods} handleSubmit={handleSubmit}>
        {!email && (
          <FormField label="E-mail" name="email" type="email" required />
        )}
        <FormField
          label="Código"
          name="securityCode"
          type="text"
          placeholder="000000"
          required
        />
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Confirmando…" : "Confirmar"}
        </Button>
      </Form>
    </AuthShell>
  );
};

export default function ConfirmSignUp() {
  return (
    <Suspense>
      <ConfirmSignUpForm />
    </Suspense>
  );
}
