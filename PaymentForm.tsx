import { FieldError, useFormContext, Controller } from "react-hook-form";
import TextInput from "@/components/reusable/inputs/TextInput";
import { useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { StepProps } from "@/types/auth.types";
import { debounce } from "@/utils/debounce";
import { twMerge } from "tailwind-merge";
import ErrorIcon from "@/assets/icons/error-message.svg";
import { Text, TextStyle } from "@/elements/typography/text";
import { useDispatch, useSelector } from "react-redux";
import {
  getPaymentToken,
  pollStatus,
  chargePayment,
  resetPaymentState,
} from "@/store/slices/paymentSlice"; // Import from the new payment slice
import { AppDispatch, RootState } from "@/store/store"; // Adjust based on your store setup

type PaymentFormProps = StepProps & {
  setProcessingFromPayment?: (v: boolean) => void;
};

const newTxnId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
export default function PaymentForm({
  setProcessingFromPayment,
}: PaymentFormProps) {
  const {
    control,
    register,
    formState: { errors },
    handleSubmit,
    getValues,
  } = useFormContext();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error, cardToken, cvvToken } = useSelector(
    (state: RootState) => state.payment
  );

  useEffect(() => {
    setProcessingFromPayment?.(loading);
  }, [setProcessingFromPayment, loading]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  useEffect(() => {
    return () => {
      dispatch(resetPaymentState());
    };
  }, [dispatch]);

  // --- formatters
  const formatCard = (v: string) =>
    v
      .replace(/\D/g, "")
      .replace(/(\d{4})/g, "$1 ")
      .trim();
  const digitsOnly = (v: string) => v.replace(/\D/g, "");
  const mmYYtoMMYY = (v: string) => v.replace(/\D/g, "").slice(0, 4); // "MMYY"

  // --- debounced tokenizers (no React Query)
  const debouncedTokenizeCard = useMemo(
    () =>
      debounce(async (formatted: string) => {
        const raw = formatted.replace(/\s/g, "");
        if (raw.length === 15 || raw.length === 16) {
          dispatch(
            getPaymentToken({
              xData: formatted,
              xTokenType: "card",
            })
          );
        }
      }, 350),
    [dispatch]
  );

  const debouncedTokenizeCvv = useMemo(
    () =>
      debounce(async (cvv: string) => {
        if (cvv.length === 3 || cvv.length === 4) {
          dispatch(
            getPaymentToken({
              xData: cvv,
              xTokenType: "cvv",
            })
          );
        }
      }, 350),
    [dispatch]
  );

  const onSubmit = async () => {
    try {
      const clientTxnId = newTxnId();
      localStorage.setItem("pendingTxn", clientTxnId);

      const v = getValues();
      const cardNum = v.card_number as string;
      const cvv = v.card_cvc as string;

      let sutCardNum = cardToken;
      let sutCvv = cvvToken;

      if (!sutCardNum && cardNum) {
        const result = await dispatch(
          getPaymentToken({
            xData: formatCard(cardNum),
            xTokenType: "card",
          })
        ).unwrap();
        sutCardNum = result;
      }
      if (!sutCvv && cvv) {
        const result = await dispatch(
          getPaymentToken({
            xData: digitsOnly(cvv),
            xTokenType: "cvv",
          })
        ).unwrap();
        sutCvv = result;
      }

      if (!sutCardNum) {
        throw new Error("Card number is incomplete or not tokenized yet.");
      }

      const body = {
        clientTxnId,
        planId: v.plan,
        amount: v.totalAmount ?? v.planPrice,
        exp: mmYYtoMMYY(String(v.card_exp)), // "MM/YY" -> "MMYY"
        cardholder: { name: v.card_name },
        billing: {
          email: v.email,
          firstName: v.firstName,
          lastName: v.lastName,
          street: v.address?.street,
          city: v.address?.city,
          state: v.address?.state,
          zip: v.address?.zipCode,
          country: v.address?.country,
          phone: v.phoneNumber,
        },
        sut: { card: sutCardNum, cvv: sutCvv },
        tokenization: {
          create: true,
          customerRef: v.email,
          label: "Primary card",
        },
      };

      await dispatch(chargePayment(body)).unwrap();
      await dispatch(pollStatus(clientTxnId)).unwrap();
      localStorage.removeItem("pendingTxn");
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Payment failed";
      toast.error(errorMessage);
    }
  };

  return (
    <form
      id="payment-form"
      onSubmit={handleSubmit(onSubmit)}
      className="w-full h-max flex flex-col gap-16 justify-between mt-4 z-10"
    >
      <div className="w-full flex flex-col gap-6">
        <div className="flex flex-col gap-4 w-full">
          <span className="text-black text-xl font-bold">
            Create New Account
          </span>
          <TextInput
            id="card_name"
            label="Name on card:"
            register={register}
            error={errors.card_name as FieldError}
          />
          <Controller
            name="card_number"
            control={control}
            defaultValue=""
            render={({ field }) => {
              const hasError = !!errors.card_number;
              const displayValue = formatCard(field.value || "");

              return (
                <div className="flex flex-col gap-2 w-full">
                  <label
                    htmlFor="card_number"
                    className="block whitespace-nowrap text-sm font-semibold text-primary-100"
                  >
                    Card number
                  </label>

                  <div className="relative">
                    <input
                      id="card_number"
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="0000 0000 0000 0000"
                      maxLength={19} // 16 digits + 3 spaces
                      value={displayValue}
                      onChange={(e) => {
                        const rawDigits = digitsOnly(e.target.value);
                        const formatted = formatCard(rawDigits);

                        field.onChange(rawDigits);
                        debouncedTokenizeCard(formatted);
                      }}
                      className={twMerge(
                        "w-full h-11 p-3 truncate text-sm sm:text-base rounded-lg outline-none border",
                        hasError
                          ? "border-red-100 focus:border-red-100 focus:shadow-[0_0_0_4px_rgba(229,52,81,0.08)]"
                          : "border-light-100 focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(31,81,229,0.08)]"
                      )}
                    />
                  </div>

                  {hasError && (
                    <p className="text-red-500 text-xs flex gap-2 items-center">
                      <ErrorIcon />
                      {(errors.card_number as FieldError).message}
                    </p>
                  )}
                </div>
              );
            }}
          />
          <div className="flex flex-col md:flex-row md:items-center gap-4 w-full">
            <div className="md:flex-1">
              <TextInput
                id="card_exp"
                label="Expiration Date (MM/YY)"
                register={register}
                error={errors.card_exp as FieldError}
                classNameForInputWrapper={twMerge(
                  errors.card_exp ? "mt-6" : "mt-0"
                )}
              />
            </div>
            <div className="md:flex-1">
              <Controller
                name="card_cvc"
                control={control}
                defaultValue=""
                render={({ field }) => {
                  const hasError = !!errors.card_cvc;
                  return (
                    <div className="flex flex-col gap-2 w-full">
                      <label
                        htmlFor="card_cvc"
                        className="block whitespace-nowrap text-sm font-semibold text-primary-100"
                      >
                        CVC
                      </label>

                      <div className="relative">
                        <input
                          id="card_cvc"
                          name={field.name}
                          ref={field.ref}
                          onBlur={field.onBlur}
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          placeholder="CVV"
                          maxLength={4}
                          value={field.value ?? ""}
                          onChange={(e) => {
                            const v = e.target.value
                              .replace(/\D/g, "")
                              .slice(0, 4);
                            field.onChange(v);
                            debouncedTokenizeCvv(v);
                          }}
                          className={twMerge(
                            "w-full h-11 p-3 truncate text-sm sm:text-base rounded-lg outline-none border",
                            hasError
                              ? "border-red-100 focus:border-red-100 focus:shadow-[0_0_0_4px_rgba(229,52,81,0.08)]"
                              : "border-light-100 focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(31,81,229,0.08)]"
                          )}
                        />
                      </div>

                      {hasError && (
                        <p className="text-red-500 text-xs flex gap-2 items-center">
                          <ErrorIcon />
                          {(errors.card_cvc as FieldError).message}
                        </p>
                      )}
                    </div>
                  );
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full">
        <span className="text-black text-xl font-bold">
          Billing Information
        </span>
        <div className="flex flex-col gap-2 w-full">
          <Text
            style={TextStyle.BodySmSemiBold}
            value="Address:"
            className="text-primary-100 block"
          />
          <TextInput
            id="address.street"
            label=""
            placeholder=""
            register={register}
            error={errors.address as FieldError}
          />
          <TextInput
            id="address.street2"
            label=""
            placeholder=""
            register={register}
            error={errors.address as FieldError}
          />
        </div>
        <div className="flex flex-col md:flex-row gap-2">
          <TextInput
            id="address.city"
            label=""
            placeholder="City"
            register={register}
            error={errors.address as FieldError}
          />
          <TextInput
            id="address.state"
            label=""
            placeholder="State"
            register={register}
            error={errors.address as FieldError}
          />
          <TextInput
            id="address.zipCode"
            label=""
            placeholder="Postal code"
            register={register}
            error={errors.address as FieldError}
          />
        </div>
        <div className="flex flex-col md:flex-row gap-2">
          <TextInput
            id="address.countyOrRegion"
            label=""
            placeholder="County/Region"
            register={register}
            error={errors.address as FieldError}
          />
          <TextInput
            id="address.country"
            label=""
            placeholder="Country"
            register={register}
            error={errors.address as FieldError}
          />
        </div>
      </div>
    </form>
  );
}
