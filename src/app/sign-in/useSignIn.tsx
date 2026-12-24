import { errorCode, toastErrors } from "@/config/http";
import { AuthContext } from "@/contexts/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { signInSchema } from "./schemas";
import { SignInType } from "./types";

export const useSignIn = () => {
  const router = useRouter();
  const { signIn } = useContext(AuthContext);

  const methods = useForm<SignInType>({
    resolver: zodResolver(signInSchema),
  });

  const handleSubmit = async (data: SignInType) => {
    try {
      await signIn(data);
      router.replace("/chat");
    } catch (error) {
      if (errorCode(error) === "EMAIL_NOT_VERIFIED") {
        toast("Falta confirmar seu e-mail. Digite o código que enviamos.", {
          type: "info",
        });
        router.push(`/confirm-sign-up?email=${encodeURIComponent(data.email)}`);
        return;
      }
      toastErrors(error);
    }
  };

  return { methods, handleSubmit };
};
