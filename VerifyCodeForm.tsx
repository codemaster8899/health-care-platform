import { useForm } from "react-hook-form";
import Button from "@/elements/button/button";
import { setCode } from "@/store/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import { AppDispatch, RootState } from "@/store/store";
import { Text, TextStyle } from "@/elements/typography/text";
import TextInput from "../reusable/inputs/TextInput";
import ArrowLeftIcon from "@/assets/icons/arrow-left.svg";
import Link from "next/link";
import { useRef } from "react";
import { ButtonVariantEnum } from "@/types/reusable.types";
// import { toast } from "react-toastify";

type VerifyCodeForm = {
  code: string;
};

export default function VerifyPasswordForm() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { status } = useSelector((state: RootState) => state.auth);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm<VerifyCodeForm>();

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const watchedValues = watch();
  const noEmptyInput = Object.values(watchedValues).every(
    (elem) => elem && elem.length === 1
  );

  const onSubmit = async (data: VerifyCodeForm) => {
    const code = Object.values(data).join("");
    router.push("/confirm-reset-password");
    dispatch(setCode(code));
    // const result = await dispatch(verifyCode({ code }));
    // if (verifyCode.fulfilled.match(result)) {
    //   dispatch(setCode(code));
    //   router.push("/confirm-reset-password");
    // } else {
    //   toast.error(result.payload);
    // }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 1);
    setValue(`digit${index + 1}` as keyof VerifyCodeForm, value);
    if (value && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text");
    const digits = pastedText.replace(/\D/g, "").slice(0, 5);
    digits.split("").forEach((digit, idx) => {
      setValue(`digit${idx + 1}` as keyof VerifyCodeForm, digit);
    });

    const nextInput = inputRefs.current[digits.length];
    if (nextInput) {
      nextInput.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    const target = e.target as HTMLInputElement;
    if (e.ctrlKey || e.metaKey) return;
    const keys = ["Backspace", "ArrowLeft", "ArrowRight"];
    if (!/^[0-9]$/.test(e.key) && !keys.includes(e.key)) {
      e.preventDefault();
      return;
    }
    if (e.key === "Backspace") {
      if (!target.value && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
    if (e.key === "ArrowRight") {
      if (index < inputRefs.current.length) {
        inputRefs.current[index + 1]?.focus();
      }
    }
    if (e.key === "ArrowLeft") {
      if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  return (
    <div className="max-w-[540px] flex flex-col justify-center">
      <div className="text-base sm:text-xl lg:text-3xl  mb-2 sm:mb-4 text-black ">
        <Button
          className="rounded-full border bg-light-gray w-9 h-9 border-primary-400 mb-2 p-0"
          onClick={() => router.push("/forgot-password")}
        >
          <ArrowLeftIcon
            fill="none"
            className="bg-light-gray w-[5px] h-[10px]"
          />
        </Button>
        <Text value="Forgot your Password" style={TextStyle.BodyXLargeBold} />
        <Text
          value="We sent a reset link to sample@email.com. Enter 5 digit code that mentioned in the email"
          style={TextStyle.BodySmRegular}
          className="text-primary-200"
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex items-center justify-center gap-[29px]">
          {[...Array(5)].map((_, index) => (
            <TextInput<VerifyCodeForm>
              id={`digit${index + 1}` as keyof VerifyCodeForm}
              key={index}
              type="text"
              maxLength={1}
              register={register}
              onChange={(e) => handleChange(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={index === 0 ? handlePaste : undefined}
              inputRef={(el: HTMLInputElement | null) =>
                (inputRefs.current[index] = el)
              }
              inputClassName="text-xl text-center w-[64px] h-[64px]"
              classNameForInputWrapper="w-[64px] h-[64px]"
            />
          ))}
        </div>
        <Button
          type="submit"
          loading={isSubmitting || status === "loading"}
          label="Verify Code"
          disabled={!noEmptyInput}
          variant={ButtonVariantEnum.primary}
          className="w-full"
        />
        <div className="flex gap-1 mt-3 justify-center">
          <Text
            value="Haven’t got the email yet?"
            style={TextStyle.BodySmRegular}
            className="text-primary-200"
          />
          <Link href="/forgot-password">
            <Text
              value="Resend email"
              style={TextStyle.BodySmSemiBold}
              className="text-primary-600 underline"
            />
          </Link>
        </div>
      </form>
    </div>
  );
}
