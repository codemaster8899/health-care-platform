import { RegisterFormProps } from "@/types/auth.types";
import { subscriptionPlans } from "@/utils/constants";
import { useFormContext } from "react-hook-form";
import Button from "@/elements/button/button";
import CheckIconSVG from "@/assets/icons/check.svg";
import { twMerge } from "tailwind-merge";

export default function SubscriptionForm({ setStep }: RegisterFormProps) {
  const { setValue } = useFormContext();
  const handleSelectPlan = (planId: string) => {
    setValue("plan", planId);
    setStep();
  };

  return (
    <div className="flex gap-5 flex-col xl:flex-row z-10 w-full">
      {subscriptionPlans.map((item, index) => {
        return (
          <div
            key={item.id}
            className={twMerge(
              "relative pb-8 flex flex-col gap-6 rounded-3xl bg-primary-600-opacity w-full xl:w-1/3 overflow-hidden",
              item.isRecommend && "pt-0 bg-primary-600 text-white"
            )}
          >
            {item.isRecommend && (
              <span className="top-0 bg-primary-900 w-full h-8 flex justify-center items-center text-sm font-bold">
                RECOMMENDED
              </span>
            )}
            <div
              className={twMerge(
                "flex flex-col gap-3 pt-8 px-8 pb-0",
                item.isRecommend && "pt-0"
              )}
            >
              <span
                className={twMerge(
                  "text-xl text-black font-normal",
                  item.isRecommend && "text-white"
                )}
              >
                {item.name}
              </span>
              <span
                className={twMerge(
                  "text-3xl md:text-[40px] text-black font-semibold",
                  item.isRecommend && "text-white"
                )}
              >
                ${item.monthlyPrice.toFixed(2)}/month
              </span>
              <span
                className={twMerge(
                  "text-base text-black font-normal",
                  item.isRecommend && "text-white"
                )}
              >
                Select <b>&apos;14 days free trial&apos;</b> at checkout to
                start your free trial
              </span>
            </div>
            <div className="px-8">
              <Button
                type="submit"
                onClick={() => handleSelectPlan(item.id)}
                label="Get Started Today"
                showArrow={true}
                isReversed={item.isRecommend}
                className={twMerge(
                  "!mt-0 w-full",
                  item.isRecommend && "text-primary-600 !bg-white"
                )}
              />
            </div>
            <div
              className={twMerge(
                "border-light-200 border-t-[0.5px] w-calc([100%-32px]) mx-8",
                item.isRecommend && "border-light-300"
              )}
            ></div>
            <div className="flex flex-col gap-2 sm:gap-4 px-8">
              {index > 0 && (
                <span>
                  Everything in the <b>{subscriptionPlans[index - 1].name}</b>,
                  plus:
                </span>
              )}
              {item.options.map((option, index) => {
                return (
                  <div
                    key={index}
                    className="flex gap-3 items-center justify-start"
                  >
                    {/* <CheckIcon
                      className={twMerge(
                        "min-w-[14px] min-h-4 max-w-[14px] max-h-4 text-(--color-primary-100)",
                        item.isRecommend && "text-white"
                      )}
                    /> */}
                    <CheckIconSVG
                      className={twMerge(
                        "min-w-[14px] min-h-4 max-w-[14px] max-h-4 text-primary-100",
                        item.isRecommend && "text-white"
                      )}
                    />
                    <span
                      className={twMerge(
                        "text-sm font-normal text-primary-100",
                        item.isRecommend && "text-white"
                      )}
                    >
                      {option.long}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
