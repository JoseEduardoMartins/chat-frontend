import { errorMessages } from "@/config/http";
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
      errorMessages(error).forEach((message) =>
        toast(message, { type: "error" })
      );
    }
  };

  return { methods, handleSubmit };
};
