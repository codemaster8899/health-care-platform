import Button from "@/elements/button/button";
import TextInput from "@/components/reusable/inputs/TextInput";
import PasswordInput from "@/components/reusable/inputs/PasswordInput";
import AutoCompleteInput from "@/components/reusable/inputs/AutocompleteInput";
import { RegisterFormProps, RegisterFormValues } from "@/types/auth.types";
import { FieldError, useFormContext } from "react-hook-form";
import { Text, TextStyle } from "@/elements/typography/text";
import PhoneNumberInput from "../reusable/inputs/Phone";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { fetchPracticeTypes } from "@/store/slices/authSlice";
import GoogleAddressAutocomplete from "../reusable/inputs/GoogleAddressAutocomplete";

export default function RegisterForm({ setStep }: RegisterFormProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<RegisterFormValues>();
  const dispatch = useDispatch<AppDispatch>();
  const practiceTypeOptions = useSelector(
    (state: RootState) => state.auth.practiceTypes
  );

  useEffect(() => {
    if (!practiceTypeOptions.length) {
      dispatch(fetchPracticeTypes());
    }
  }, [dispatch, practiceTypeOptions.length]);

  return (
    <div className="flex w-full flex-col items-center justify-center  z-20 ">
      <form className="w-full h-max lg:border border-light-500 lg:shadow-[0_2px_8px_rgba(0,0,0,0.04)] rounded-lg lg:p-8 flex flex-col lg:flex-row gap-16 justify-between">
        <div className="w-full flex flex-col gap-4">
          <Text
            style={TextStyle.BodyXLargeBold}
            value="Create New Account"
            className="mb-8 text-black"
          />
          <AutoCompleteInput
            id="practiceTypes"
            label="Practice Type*"
            error={errors.practiceTypes as FieldError}
            suggestions={practiceTypeOptions}
            register={register}
          />
          <TextInput
            id="companyName"
            label="Company Name*"
            register={register}
            error={errors.companyName as FieldError}
          />
          <div className="flex flex-col md:flex-row gap-0 md:gap-4 w-full">
            <TextInput
              id="firstName"
              label="First Name*"
              register={register}
              error={errors.firstName as FieldError}
            />
            <TextInput
              id="lastName"
              label="Last Name*"
              register={register}
              error={errors.lastName as FieldError}
            />
          </div>
          <div className="flex flex-col md:flex-row gap-0 md:gap-4 w-full">
            <PhoneNumberInput id="phoneNumber" label="Phone Number*" />
            <TextInput
              id="companyWebsite"
              label="Company Website"
              register={register}
              error={errors.companyWebsite as FieldError}
            />
          </div>
          <div className="flex flex-col gap-2 md:mt-12 w-full">
            <Text
              style={TextStyle.BodySmSemiBold}
              value="Address:"
              className="text-primary-100 block"
            />
            <GoogleAddressAutocomplete
              countryRestriction="US"
              label="Search address"
              placeholder="Type your full address…"
            />

            <div className="flex flex-col md:flex-row gap-2">
              <TextInput
                id="address.country"
                label=""
                placeholder="Country*"
                register={register}
                error={errors.address?.country as FieldError}
              />
              <TextInput
                id="address.countyOrRegion"
                label=""
                placeholder="County/Region"
                register={register}
                error={errors.address?.countyOrRegion as FieldError}
              />
            </div>
            <TextInput
              id="address.street"
              label=""
              placeholder="Street"
              register={register}
              error={errors.address?.street as FieldError}
            />
            <TextInput
              id="address.street2"
              label=""
              placeholder="Street2"
              register={register}
              error={errors.address?.street2 as FieldError}
            />
            <div className="flex flex-col md:flex-row gap-2">
              <TextInput
                id="address.city"
                label=""
                placeholder="City"
                register={register}
                error={errors.address?.city as FieldError}
              />
              <TextInput
                id="address.state"
                label=""
                placeholder="State"
                register={register}
                error={errors.address?.state as FieldError}
              />
              <TextInput
                id="address.zipCode"
                label=""
                placeholder="Postal code"
                register={register}
                error={errors.address?.zipCode as FieldError}
              />
            </div>
          </div>
        </div>
        <div className="border-primary-500 border-[0.5px]"></div>
        <div className="w-full flex flex-col gap-4">
          <Text
            style={TextStyle.BodyXLargeBold}
            value="Login Information"
            className="mb-8 text-black"
          />

          <TextInput
            id="username"
            label="Username*"
            register={register}
            error={errors.username as FieldError}
          />
          <div className="flex flex-col md:flex-row  gap-0 md:gap-4 w-full">
            <TextInput
              id="email"
              label="Email*"
              register={register}
              error={errors.email as FieldError}
            />
            <TextInput
              id="confirm_email"
              label="Confirm Email Address*"
              register={register}
              error={errors.confirm_email as FieldError}
            />
          </div>
          <div className="flex flex-col md:flex-row  gap-2 md:gap-4 w-full">
            <PasswordInput
              id="password"
              label="Password*"
              register={register}
              error={errors.password as FieldError}
            />
            <PasswordInput
              id="confirm_password"
              label="Confirm Password*"
              register={register}
              error={errors.confirm_password as FieldError}
            />
          </div>
        </div>
      </form>
      <div className="w-full flex justify-end">
        <Button
          type="submit"
          onClick={setStep}
          label="Continue"
          showArrow={true}
          className="!w-[154px]"
        />
      </div>
    </div>
  );
}
