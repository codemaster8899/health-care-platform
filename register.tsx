import LoginBackground from "@/assets/images/login-background.png";
import Image from "next/image";
import { useState } from "react";
import RegisterForm from "@/components/register/RegisterForm";
import SubscriptionsForm from "@/components/register/Subscription";
import PaymentForm from "@/components/register/PaymentForm";
import Logo from "@/assets/images/login-logo.png";
import CardBackground from "@/assets/images/card-background.png";
import LockIcon from "@/assets/icons/lock.svg";
import { useDispatch } from "react-redux";
import { getLoggedInUser, registerUser } from "@/store/slices/authSlice";
import type { AppDispatch } from "@/store/store";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { registerSchema } from "@/schemas/register-schema";
import { StepDefinition } from "@/types/auth.types";
import { subscriptionPlans } from "@/utils/constants";
import { registrationFieldsPerStep } from "@/utils/constants";
import CheckIcon from "@/assets/icons/check.svg";
import RotatedFlower from "@/assets/images/rotated-flower.png";
import { twMerge } from "tailwind-merge";
import CheckboxInput from "@/components/reusable/inputs/CheckboxInput";
import Button from "@/elements/button/button";
import { mapRegisterFormToPayload } from "@/utils/mapRegisterFormToPayload";
import { toast } from "react-toastify";
import { useRouter } from "next/router";

export default function RegistrationPage() {
  const [step, setStep] = useState<number>(1);
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const methods = useForm({
    resolver: yupResolver(registerSchema),
    mode: "onBlur",
    reValidateMode: "onBlur",
    shouldUnregister: false,
    defaultValues: {
      free: false,
      practiceTypes: [],
    },
  });
  const freeCheckbox = methods.watch("free");
  const selectedPlan = "starter";
  const [proccesingFromPayment, setProcessingFromPayment] = useState(false);
  const planIndex =
    subscriptionPlans.findIndex((item) => item.id === selectedPlan) || 0;
  const plan = subscriptionPlans[planIndex];
  const steps: StepDefinition[] = [
    {
      component: RegisterForm,
      title: "Create New Account",
      subtitle:
        "If you are new to ClientCare, please create a new account for your subscription",
    },
    {
      component: SubscriptionsForm,
      title: "Choose a plan that fits your needs",
      subtitle:
        "Need to change your plan or add more users? No problem, do that right from your manage account section.",
    },
    {
      component: PaymentForm,
      title: "Enter Payment Information",
      subtitle: "",
    },
  ];

  const { component: StepComponent, title, subtitle } = steps[step - 1];

  const handleSetStep = async () => {
    const currentFields = registrationFieldsPerStep[step - 1];
    const isValid = await methods.trigger(currentFields);
    if (!isValid) return;

    if (step < 3) {
      setStep((s) => s + 1);
      return;
    }
    const rawFormData = methods.getValues();
    const payload = mapRegisterFormToPayload(rawFormData);
    const result = await dispatch(registerUser(payload));
    if (registerUser.fulfilled.match(result)) {
      dispatch(getLoggedInUser());
      toast.success("Registration successful");
    } else {
      toast.error(result.payload || "Registration failed");
    }
    router.push("/clients");
  };

  return (
    <div className="flex flex-col lg:flex-row min-w-full min-h-full h-max">
      <div
        className={twMerge(
          "relative w-full justify-center items-center overflow-x-hidden py-16",
          step === 3 && "lg:w-1/2"
        )}
      >
        <Image
          src={LoginBackground}
          alt="Login Background"
          className="object-cover z-0 top-0 absolute right-0 "
        />
        <div
          className={twMerge(
            "z-10 mx-10 lg:mx-24 flex flex-col items-center sm:items-start gap-8 ",
            step === 3 && "lg:mx-10 xl:!mx-24"
          )}
        >
          <Image
            src={Logo}
            alt="Logo"
            className=" z-10 text-center sm:text-left"
          />
          <div className="flex flex-col gap-2 sm:gap-0">
            <span className="text-black font-normal text-4xl z-10 text-center sm:text-left">
              {title}
            </span>
            <span className="text-gray font-normal text-base z-10 text-center sm:text-left">
              {subtitle}
            </span>
          </div>
          <FormProvider {...methods}>
            {step === 3 ? (
              <PaymentForm
                setStep={handleSetStep}
                setProcessingFromPayment={setProcessingFromPayment}
              />
            ) : (
              <StepComponent setStep={handleSetStep} />
            )}
          </FormProvider>
        </div>
      </div>
      {step === 3 && (
        <div className="relative lg:w-1/2 p-16 max-sm:p-6 xl:p-[88px] xl:pt-[77px] flex flex-col justify-between">
          <Image
            src={CardBackground}
            alt="Card Background"
            fill
            className="object-cover z-0 top-0 absolute right-0 "
          />
          <div className="flex flex-col gap-4 z-10">
            {plan && (
              <div
                className="relative flex justify-end gap-4 bg-white rounded-2xl p-4 sm:px-11 sm:py-8 shadow-[0_0_24px_0_rgba(0,0,0,0.05)] border border-[#e5e5e5] bg-bottom xl:bg-left-bottom"
                style={{
                  backgroundImage: `url(${RotatedFlower.src})`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "auto",
                }}
              >
                <div className="flex flex-col w-full xl:w-1/2">
                  <span className="text-black font-normal text-xl">
                    {plan.name}
                  </span>
                  <span className="text-black font-semibold text-4xl sm:text-[40px]">
                    ${plan.monthlyPrice}/month
                  </span>
                  <span className="text-primary-200 font-normal text-sm">
                    Experience how effortlessly you can manage maternity care
                    with our all-in-one platform.
                  </span>
                  <div className="flex flex-col gap-2 sm:gap-4 mt-6">
                    {planIndex > 0 && (
                      <span>
                        Everything in the{" "}
                        <b>{subscriptionPlans[planIndex - 1].name}</b>, plus:
                      </span>
                    )}
                    {plan.options.map((option, index) => {
                      return (
                        <div
                          key={index}
                          className="flex gap-1 items-center justify-start"
                        >
                          <CheckIcon className="min-w-[14px] min-h-4 max-w-[14px] max-h-4 text-primary-100" />
                          <span className="text-primary-200 font-normal text-sm">
                            {option.short}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
            <div
              className={twMerge(
                "p-4 sm:p-6 flex gap-2 sm:gap-4 bg-white rounded-2xl shadow-[0_0_24px_0_rgba(0,0,0,0.05)] border border-[#e5e5e5]",
                freeCheckbox && "border-[#59798F] bg-[#ECF7FE]"
              )}
            >
              <div className="w-6 h-6">
                <CheckboxInput
                  name="free"
                  label=""
                  register={methods.register}
                  className="w-4 h-4 sm:w-6 sm:h-6 mt-1"
                />
              </div>
              <div className="flex flex-col gap-2 text-primary-100 w-full">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-sm sm:text-2xl">
                    14 days free trial
                  </span>
                  <span className="font-semibold text-base">$0/Month</span>
                </div>
                <span className=" font-normal text-[10px] text-justify">
                  14 days free trial free trial includes limited features.
                  Integrations like labs, e-prescribe, FullScript, and others
                  are not included.
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-4 z-10 mt-4">
            <div className="flex justify-between items-center text-primary-100">
              <span className="font-normal text-2xl sm:text-4xl">Total</span>
              <span className="font-semibold text-2xl sm:text-4xl">
                ${plan.monthlyPrice} per Month
              </span>
            </div>
            <div className="flex gap-4 text-primary-100 items-center">
              <Image src={LockIcon} alt="lock" className="w-4 h-4" />
              <span className=" font-normal text-xs text-justify">
                Guaranteed to be safe & secure, ensuring that all transactions
                are protected with the highest level of security
              </span>
            </div>
            {step === 3 && (
              <div className="relative w-full">
                <Button
                  type="submit"
                  form="payment-form"
                  label={
                    proccesingFromPayment ? "Processing…" : "Start My Plan"
                  }
                  disabled={proccesingFromPayment}
                  showArrow
                  className="!mt-0 w-full"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
