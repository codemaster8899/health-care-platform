import { useRouter } from "next/router";
import Button from "@/elements/button/button";
import { Text, TextStyle } from "@/elements/typography/text";
import SuccesMarkIcon from "@/assets/icons/success-mark.svg";
import { ButtonVariantEnum } from "@/types/reusable.types";

export default function SuccessResetForm() {
  const router = useRouter();

  return (
    <div className="p-6">
      <div className="flex flex-col items-center justify-center gap-8  text-black">
        <SuccesMarkIcon className="w-[107px] h-[107px]" />
        <div className="flex flex-col gap-4 text-center">
          <Text value="Successful" style={TextStyle.Body2XLargeSemibold} />
          <Text
            value="Congratulations! Your password has been changed. Click continue to login"
            style={TextStyle.BodyBaseLarge}
            className="text-light-400"
          />
        </div>
      </div>

      <Button
        label="Back to Login"
        className="sm:mt-6 w-full"
        onClick={() => router.push("/login")}
        variant={ButtonVariantEnum.primary}
      />
    </div>
  );
}
