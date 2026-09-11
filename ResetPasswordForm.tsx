import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import PasswordInput from "@/components/reusable/inputs/PasswordInput";
import type { ResetPasswordFormValues } from "@/types/auth.types";
import { resetPassword } from "@/store/slices/authSlice";
import { AppDispatch, RootState } from "@/store/store";
import Button from "@/elements/button/button";
import { resetPasswordSchema } from "@/schemas/reset-password-schema";
import ArrowLeftIcon from "@/assets/icons/arrow-left.svg";
import { Text, TextStyle } from "@/elements/typography/text";
import { toast } from "react-toastify";
import { ButtonVariantEnum } from "@/types/reusable.types";

export default function ResetPasswordForm() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { status, email } = useSelector((state: RootState) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: yupResolver(resetPasswordSchema),
    mode: "onBlur",
  });

  const onSubmit = async (data: ResetPasswordFormValues) => {
    const token = localStorage.getItem("resetToken") || "";
    if (!email) {
      toast.error("Please enter your email");
      return;
    }
    const result = await dispatch(
      resetPassword({
        email,
        token,
        password: data.password,
        confirmPassword: data.confirmPassword,
      })
    );

    if (resetPassword.fulfilled.match(result)) {
      router.push("/success-reset");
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
        <Text value="Set a new password" style={TextStyle.BodyXLargeBold} />
        <Text
          value="Create a new password. Ensure it differs from previous ones for security"
          style={TextStyle.BodySmRegular}
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-6">
          <PasswordInput
            id="password"
            label="Password"
            register={register}
            error={errors.password}
            placeholder="Enter your new password"
          />
          <PasswordInput
            id="confirmPassword"
            label="Confirm Password"
            register={register}
            error={errors.confirmPassword}
            placeholder="Re-enter password"
          />
        </div>

        <Button
          type="submit"
          loading={isSubmitting || status === "loading"}
          label="Update Password"
          disabled={!!errors.password || !!errors.confirmPassword}
          className="w-full"
          variant={ButtonVariantEnum.primary}
        />
      </form>
    </div>
  );
}
