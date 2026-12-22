import { z } from "zod";

export const confirmSignUpSchema = z.object({
  email: z
    .string({ message: "Informe o e-mail do cadastro" })
    .email({ message: "E-mail inválido" }),
  securityCode: z
    .string({ message: "Informe o código" })
    .regex(/^\d{6}$/, "O código tem 6 números"),
});
