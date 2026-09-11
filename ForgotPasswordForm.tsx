import { useForm } from "react-hook-form";
import Button from "@/elements/button/button";
import { ForgotPasswordRequest } from "@/types/auth.types";
import { forgotPassword, setEmail } from "@/store/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import { RootState } from "@/store/store";
import { Text, TextStyle } from "@/elements/typography/text";
import TextInput from "../reusable/inputs/TextInput";
import ArrowLeftIcon from "@/assets/icons/arrow-left.svg";
import { AppDispatch } from "@/store/store";
import { forgotPasswordSchema } from "@/schemas/forgot-password-schema";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import { ButtonVariantEnum } from "@/types/reusable.types";

export default function ForgotPasswordForm() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { status } = useSelector((state: RootState) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordRequest>({
    resolver: yupResolver(forgotPasswordSchema),
    mode: "onBlur",
  });

  const onSubmit = async (data: ForgotPasswordRequest) => {
    const result = await dispatch(forgotPassword(data));
    if (forgotPassword.fulfilled.match(result)) {
      dispatch(setEmail(data.email));
      router.push("/verify-code");
    } else {
      toast.error(result.payload);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-2 sm:mb-4 lg:mb-6 text-black">
        <Button
          className="rounded-full border bg-light-gray w-9 h-9 border-primary-400 mb-2 p-0"
          onClick={() => router.push("/login")}
        >
          <ArrowLeftIcon
            fill="none"
            className="bg-light-gray w-[5px] h-[10px]"
          />
        </Button>
        <Text value="Forgot your Password" style={TextStyle.BodyXLargeBold} />
        <Text
          value="Please enter your email to reset the password"
          style={TextStyle.BodySmRegular}
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <TextInput<ForgotPasswordRequest>
          id="email"
          label="Your Email"
          register={register}
          error={errors.email}
          className="font-semibold"
          inputClassName="text-sm font-normal"
        />
        <Button
          type="submit"
          loading={isSubmitting || status === "loading"}
          label="Reset Password"
          disabled={!!errors?.email}
          variant={ButtonVariantEnum.primary}
          className="w-full"
        />
      </form>
    </div>
  );
}
