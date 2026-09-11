import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";
import { toast } from "react-toastify";

export type TokenType = "card" | "cvv";

export interface GetPaymentTokenArgs {
  xData: string;
  xTokenType: TokenType;
  xCVV?: string;
}

export interface ChargePaymentArgs {
  clientTxnId: string;
  planId: string;
  amount: number;
  exp: string;
  cardholder: { name: string };
  billing: {
    email: string;
    firstName: string;
    lastName: string;
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
    phone?: string;
  };
  sut: { card: string; cvv: string | null };
  tokenization: {
    create: boolean;
    customerRef: string;
    label: string;
  };
}

interface BackendResponse {
  xResult?: "A" | "D" | "E";
  xError?: string;
  xErrorCode?: string;
  xResultData?: { xToken?: string };
  token?: string;
}

interface PollStatusResponse {
  status: "pending" | "approved" | "declined" | "timeout";
  ref?: string;
  message?: string;
}

interface PaymentState {
  loading: boolean;
  error: string | null;
  cardToken: string | null;
  cvvToken: string | null;
  paymentStatus: PollStatusResponse | null;
}

const initialState: PaymentState = {
  loading: false,
  error: null,
  cardToken: null,
  cvvToken: null,
  paymentStatus: null,
};

export const getPaymentToken = createAsyncThunk<
  string,
  GetPaymentTokenArgs,
  { rejectValue: string }
>(
  "payment/getPaymentToken",
  async ({ xData, xTokenType, xCVV }, { rejectWithValue }) => {
    try {
      const res = await axios.post<BackendResponse>("/api/payment-token", {
        xData,
        xTokenType,
        xCVV,
      });

      const token = res.data?.xResultData?.xToken ?? res.data?.token;
      if (!token) {
        const msg = res.data?.xError || "Token not returned";
        toast.error(msg);
        return rejectWithValue(msg);
      }
      return token;
    } catch (err) {
      const error = err as AxiosError<{ xError?: string }>;
      const message =
        error.response?.data?.xError ||
        error.message ||
        "Payment tokenization failed";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const pollStatus = createAsyncThunk<
  PollStatusResponse,
  string,
  { rejectValue: string }
>("payment/pollStatus", async (clientTxnId, { rejectWithValue }) => {
  try {
    const start = Date.now();
    while (Date.now() - start < 60_000) {
      const res = await fetch(
        `/api/payments/status?clientTxnId=${clientTxnId}`,
        { cache: "no-store" }
      );
      const data: PollStatusResponse = await res.json();
      if (data.status !== "pending") return data;
      await new Promise((r) => setTimeout(r, 2000));
    }
    return { status: "timeout" };
  } catch (err) {
    const error = err as Error;
    const message = error.message || "Failed to poll payment status";
    toast.error(message);
    return rejectWithValue(message);
  }
});

export const chargePayment = createAsyncThunk<
  void,
  ChargePaymentArgs,
  { rejectValue: string }
>("payment/chargePayment", async (body, { rejectWithValue }) => {
  try {
    await fetch("/payments/sola/charge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((r) => r.json());
  } catch (err) {
    const error = err as Error;
    const message = error.message || "Payment charge failed";
    toast.error(message);
    return rejectWithValue(message);
  }
});

const paymentSlice = createSlice({
  name: "payment",
  initialState,
  reducers: {
    resetPaymentState: (state) => {
      state.cardToken = null;
      state.cvvToken = null;
      state.paymentStatus = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getPaymentToken.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPaymentToken.fulfilled, (state, action) => {
        state.loading = false;
        if (action.meta.arg.xTokenType === "card") {
          state.cardToken = action.payload;
        } else if (action.meta.arg.xTokenType === "cvv") {
          state.cvvToken = action.payload;
        }
      })
      .addCase(getPaymentToken.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Unknown error";
      })
      .addCase(pollStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(pollStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentStatus = action.payload;
        if (action.payload.status === "approved") {
          toast.success("Payment approved!");
        } else if (action.payload.status === "declined") {
          toast.error(action.payload.message ?? "Payment declined");
        } else if (action.payload.status === "timeout") {
          toast.info("Still processing. You can check again in a moment.");
        } else {
          toast.error(action.payload.message ?? "Payment error");
        }
      })
      .addCase(pollStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Unknown error";
      })
      .addCase(chargePayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(chargePayment.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(chargePayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Unknown error";
      });
  },
});

export const { resetPaymentState } = paymentSlice.actions;
export default paymentSlice.reducer;
