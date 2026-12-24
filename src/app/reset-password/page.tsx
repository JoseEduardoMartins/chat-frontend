"use client";

import {
  AuthShell,
  Button,
  Form,
  FormField,
  Link,
  ResendCodeButton,
} from "@/components";
import { toastErrors } from "@/config/http";
import { forgotPasswordRequest, resetPasswordRequest } from "@/services/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { z } from "zod";

const schema = z
  .object({
    email: z
      .string({ message: "Informe o e-mail da conta" })
      .email({ message: "E-mail inválido" }),
    securityCode: z
      .string({ message: "Informe o código" })
      .regex(/^\d{6}$/, "O código tem 6 números"),
    password: z
      .string({ message: "Crie uma senha" })
      .min(8, "A senha precisa de pelo menos 8 caracteres")
      .max(72, "A senha pode ter no máximo 72 caracteres"),
    confirmPassword: z.string({ message: "Repita a senha" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não são iguais",
  });

type ResetPasswordForm = z.infer<typeof schema>;

const ResetPasswordContent = () => {
  const router = useRouter();
  const email = useSearchParams().get("email") ?? "";
  const methods = useForm<ResetPasswordForm>({
    resolver: zodResolver(schema),
    defaultValues: { email },
  });
  const { isSubmitting } = methods.formState;

  const handleSubmit = async (data: ResetPasswordForm) => {
    try {
      await resetPasswordRequest({
        email: data.email,
        securityCode: data.securityCode.trim(),
        password: data.password,
      });
      toast("Senha alterada. Entre com a senha nova.", { type: "success" });
      router.push("/sign-in");
    } catch (error) {
      toastErrors(error);
    }
  };

  return (
    <AuthShell
      title="Criar senha nova"
      subtitle={
        email ? (
          <>
            Se existir uma conta com <strong className="text-fg">{email}</strong>,
            o código chegou lá. Ele vale 15 minutos.
          </>
        ) : (
          "Digite o e-mail da conta, o código que você recebeu e a senha nova."
        )
      }
      footer={
        <>
          Lembrou? <Link href="/sign-in">Entrar</Link>
        </>
      }
    >
      <Form methods={methods} handleSubmit={handleSubmit}>
        {!email && <FormField label="E-mail" name="email" type="email" required />}
        <FormField
          label="Código"
          name="securityCode"
          type="text"
          placeholder="000000"
          required
        />
        <FormField label="Senha nova" name="password" type="password" required />
        <FormField
          label="Repita a senha nova"
          name="confirmPassword"
          type="password"
          required
        />
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Salvando…" : "Salvar senha nova"}
        </Button>
        <span className="text-center">
          <ResendCodeButton
            onResend={async () => {
              if (!(await methods.trigger("email"))) return false;
              await forgotPasswordRequest(methods.getValues("email"));
            }}
          />
        </span>
      </Form>
    </AuthShell>
  );
};

export default function ResetPassword() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
