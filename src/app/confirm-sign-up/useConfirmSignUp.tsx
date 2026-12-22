import { errorMessages } from "@/config/http";
import { AuthContext } from "@/contexts/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useContext } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { confirmSignUpSchema } from "./shemas";
import { ConfirmSignUpType } from "./types";

export const useConfirmSignUp = () => {
  const router = useRouter();
  const email = useSearchParams().get("email") ?? "";
  const { confirmSignUp } = useContext(AuthContext);

  const methods = useForm<ConfirmSignUpType>({
    resolver: zodResolver(confirmSignUpSchema),
    defaultValues: { email },
  });

  const handleSubmit = async (data: ConfirmSignUpType) => {
    try {
      await confirmSignUp({
        email: data.email,
        securityCode: data.securityCode.trim(),
      });
      toast("E-mail confirmado. Agora é só entrar.", { type: "success" });
      router.push("/sign-in");
    } catch (error) {
      errorMessages(error).forEach((message) =>
        toast(message, { type: "error" })
      );
    }
  };

  return { methods, handleSubmit, email };
};
