import { errorMessages } from "@/config/http";
import { AuthContext } from "@/contexts/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { signUpSchema } from "./schemas";
import { SignUpType } from "./types";

export const useSignUp = () => {
  const router = useRouter();
  const { signUp } = useContext(AuthContext);

  const methods = useForm<SignUpType>({
    resolver: zodResolver(signUpSchema),
  });

  const handleSubmit = async (data: SignUpType) => {
    try {
      await signUp(data);
      router.push(`/confirm-sign-up?email=${encodeURIComponent(data.email)}`);
    } catch (error) {
      errorMessages(error).forEach((message) =>
        toast(message, { type: "error" })
      );
    }
  };

  return { methods, handleSubmit };
};
