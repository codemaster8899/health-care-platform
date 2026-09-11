import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import Image from "next/image";
import TextInput from "@/components/reusable/inputs/TextInput";
import PasswordInput from "@/components/reusable/inputs/PasswordInput";
import CheckboxInput from "@/components/reusable/inputs/CheckboxInput";
import type { LoginRequest } from "@/types/auth.types";
import { getLoggedInUser, loginUser } from "@/store/slices/authSlice";
import { AppDispatch, RootState } from "@/store/store";
import Logo from "@/assets/images/login-logo.png";
import Link from "next/link";
import Button from "@/elements/button/button";
import { loginSchema } from "@/schemas/login-schema";
import { toast } from "react-toastify";
import { ButtonVariantEnum } from "@/types/reusable.types";

export default function LoginForm() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { status } = useSelector((state: RootState) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequest>({
    resolver: yupResolver(loginSchema),
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: {
      remember: false,
    },
  });

  const onSubmit = async (data: LoginRequest) => {
    const result = await dispatch(loginUser(data));

    if (loginUser.fulfilled.match(result)) {
      dispatch(getLoggedInUser());
      router.push("/dashboard");
    } else {
      toast.error(result.payload || "Failed to login");
    }
  };

  return (
    <div className="p-6">
      <div className="flex mb-[14px]">
        <Image src={Logo} alt="Logo" />
      </div>

      <div className="text-base sm:text-xl lg:text-[20px] font-bold mb-2 sm:mb-6 text-black">
        <span>Log In to Your Account</span>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-4">
          <TextInput<LoginRequest>
            id="username"
            label="Username"
            register={register}
            error={errors.username}
            classNameForLabel="text-xs"
          />
          <PasswordInput
            id="password"
            label="Password"
            register={register}
            error={errors.password}
            labelClassName="text-xs"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-1 justify-between items-center mt-1">
          <CheckboxInput
            name="remember"
            label="Remember me"
            register={register}
            className="text-gray text-xs"
          />
          <Link
            href="forgot-password"
            className="text-xs text-primary-600 font-medium"
          >
            Forgot Username or Password?
          </Link>
        </div>

        <Button
          type="submit"
          loading={isSubmitting || status === "loading"}
          label="Login"
          variant={ButtonVariantEnum.primary}
          className="w-full text-[14px]"
        />
      </form>

      <div className="flex items-center mt-3 mb-4">
        <div className="flex-grow h-px bg-gray-200"></div>
        <span className="mx-4 text-gray font-medium text-xs">OR</span>
        <div className="flex-grow h-px bg-gray-200"></div>
      </div>

      <div className="text-center">
        <Link
          href="/register"
          className="text-primary-600 text-sm font-semibold hover:underline"
        >
          Create a new account
        </Link>
      </div>
    </div>
  );
}
