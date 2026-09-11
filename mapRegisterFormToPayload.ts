import {
  RegisterFormValues,
  RegisterPayload,
  Option,
} from "@/types/auth.types";

function getOptionValue<
  T extends { value: string } | string | undefined | null
>(val: T): string | undefined {
  if (!val) return undefined;
  if (typeof val === "string") return val;
  return val.value;
}

type RegisterFormValuesLike = Omit<
  RegisterFormValues,
  "practiceTypes" | "address"
> & {
  practiceTypes?: Option[];
  address?: RegisterFormValues["address"];
};

export function mapRegisterFormToPayload(
  data: RegisterFormValuesLike
): RegisterPayload {
  return {
    username: data.username,
    password: data.password,
    firstName: data.firstName,
    practiceTypes: (data.practiceTypes || []).map((option) => {
      return option.value;
    }),
    lastName: data.lastName,
    email: data.email,
    companyName: data.companyName,
    phoneNumber: data.phoneNumber,
    companyWebsite: data.companyWebsite || "",
    address: {
      street: data?.address?.street || "",
      street2: data?.address?.street2 || "",
      city: data?.address?.city || "",
      state: getOptionValue(data?.address?.state) || "",
      zipCode: data?.address?.zipCode || "",
      country: data?.address?.country || "",
      countyOrRegion: data?.address?.countyOrRegion || "",
    },
  };
}
