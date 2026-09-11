# Healthcare Auth & Billing — Selected Modules

Selected **Next.js / React** modules from a healthcare platform: login/register, password reset, email verification, subscription, and payment flows.

> Pieces of a larger app. Imports like `@/store`, `@/components`, and `@/schemas` refer to that full codebase.

## What’s included

| File | Role |
|------|------|
| `LoginForm.tsx` / `RegisterForm.tsx` / `register.tsx` | Auth forms (React Hook Form + Yup + Redux) |
| `ForgotPasswordForm.tsx` / `ResetPasswordForm.tsx` / `ConfirmResetPasswordForm.tsx` / `SuccessResetForm.tsx` | Password recovery steps |
| `VerifyCodeForm.tsx` | Email/SMS verification code entry |
| `Subscription.tsx` / `PaymentForm.tsx` | Plan selection and payment UI |
| `authSlice.ts` / `paymentSlice.ts` | Redux Toolkit slices for auth and payments |
| `mapRegisterFormToPayload.ts` | Maps register form values to API payload |
| `text.tsx` | Shared copy / typography helpers |

## Tech stack

React, TypeScript, Next.js, Redux Toolkit, React Hook Form, Yup

## Author

**codemaster8899**
