import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import { AppDispatch, RootState } from "@/store/store";
import Button from "@/elements/button/button";
import ArrowLeftIcon from "@/assets/icons/arrow-left.svg";
import { Text, TextStyle } from "@/elements/typography/text";
import { confirmResetPassword } from "@/store/slices/authSlice";
import { toast } from "react-toastify";
import { ButtonVariantEnum } from "@/types/reusable.types";

export default function ConfirmResetPasswordForm() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { status, email, code } = useSelector((state: RootState) => state.auth);

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();

  const onSubmit = async () => {
    if (!email || !code) {
      toast.error("Please enter your email and code");
      return;
    }
    const result = await dispatch(confirmResetPassword({ email, code }));
    if (confirmResetPassword.fulfilled.match(result)) {
      const token = result.payload.token;
      localStorage.setItem("resetToken", token);
      router.push("/reset-password");
    } else {
      toast.error(result.payload);
    }
  };

  return (
    <div className="p-6">
      <div className="text-base sm:text-xl lg:text-3xl text-black">
        <Button
          className="rounded-full border bg-light-gray w-9 h-9 border-primary-400 mb-2 p-0"
          onClick={() => router.push("/verify-code")}
        >
          <ArrowLeftIcon
            fill="none"
            className="bg-light-gray w-[5px] h-[10px]"
          />
        </Button>
        <Text value="Password" style={TextStyle.BodyXLargeBold} />
        <Text
          value="Your password has been successfully reset. Click confirm to set a new password"
          style={TextStyle.BodySmRegular}
          className="text-primary-200"
        />
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Button
          type="submit"
          loading={isSubmitting || status === "loading"}
          label="Confirm"
          className="sm:mt-6 w-full"
          variant={ButtonVariantEnum.primary}
        />
      </form>
    </div>
  );
}
