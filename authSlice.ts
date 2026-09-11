import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import type {
  LoginRequest,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
  User,
} from "@/types/auth.types";
import api from "@/lib/axios";
import { AxiosError } from "axios";
import Cookies from "js-cookie";
import type { PracticeTypeDto } from "@/types/auth.types";
import type { Option } from "@/types/reusable.types";

type GetLoggedInUserError = {
  status?: number;
  message: string;
};

interface AuthState {
  token: string | null;
  user: LoginResponse["user"] | null;
  loggedUser: User | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  message: string | null;
  email: string | null;
  code: string | null;
  practiceTypes: Option[];
  practiceTypesStatus: "idle" | "loading" | "succeeded" | "failed";
  practiceTypesError: string | null;
}

const initialState: AuthState = {
  token: null,
  user: null,
  loggedUser: null,
  status: "idle",
  error: null,
  message: null,
  email: null,
  code: null,
  practiceTypes: [],
  practiceTypesStatus: "idle",
  practiceTypesError: null,
};

// Practice Types

export const fetchPracticeTypes = createAsyncThunk<
  Option[],
  void,
  { rejectValue: string }
>("auth/fetchPracticeTypes", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get<PracticeTypeDto[]>("/users/practice-types");
    const options: Option[] = (res.data ?? []).map((pt) => ({
      value: pt.id,
      label: pt.name,
    }));
    return options;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    return rejectWithValue(
      err.response?.data?.message || "Failed to load practice types"
    );
  }
});

// Login
export const loginUser = createAsyncThunk<
  LoginResponse,
  LoginRequest,
  { rejectValue: string }
>("auth/login", async (formData, { rejectWithValue }) => {
  try {
    const response = await api.post<LoginResponse>("/auth/sign-in", formData);
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    return rejectWithValue(err.response?.data?.message || "Login failed");
  }
});

// Register
export const registerUser = createAsyncThunk<
  RegisterResponse,
  RegisterPayload,
  { rejectValue: string }
>("auth/register", async (formData, { rejectWithValue }) => {
  try {
    const response = await api.post<RegisterResponse>(
      "/auth/sign-up",
      formData
    );
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    return rejectWithValue(
      err.response?.data?.message || "Registration failed"
    );
  }
});

// Forgot Password
export const forgotPassword = createAsyncThunk<
  { message: string },
  { email: string },
  { rejectValue: string }
>("auth/forgotPassword", async ({ email }, { rejectWithValue }) => {
  try {
    const response = await api.post<{ message: string }>(
      "/auth/forgot-password",
      { email }
    );
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    return rejectWithValue(
      err.response?.data?.message || "Forgot password failed"
    );
  }
});

///API ?

//Verify Code
export const verifyCode = createAsyncThunk<
  { message: string },
  { code: string },
  { rejectValue: string }
>("auth/verifyCode", async ({ code }, { rejectWithValue }) => {
  try {
    const response = await api.post<{ message: string }>("/auth/verify-code", {
      code,
    });
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    return rejectWithValue(err.response?.data?.message || "Verify code failed");
  }
});

// Confirm Reset Password
export const confirmResetPassword = createAsyncThunk<
  { token: string },
  { email: string; code: string },
  { rejectValue: string }
>("auth/confirmResetPassword", async ({ code, email }, { rejectWithValue }) => {
  try {
    const response = await api.post<{ token: string }>(
      "/auth/confirm-reset-code",
      {
        code,
        email,
      }
    );
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    return rejectWithValue(
      err.response?.data?.message || "Confirm Reset password failed"
    );
  }
});

// Reset Password
export const resetPassword = createAsyncThunk<
  { message: string },
  { email: string; token: string; password: string; confirmPassword: string },
  { rejectValue: string }
>(
  "auth/resetPassword",
  async ({ email, token, password, confirmPassword }, { rejectWithValue }) => {
    try {
      const response = await api.post<{ message: string }>(
        "/auth/reset-password",
        {
          email,
          token,
          password,
          confirmPassword,
        }
      );
      return response.data;
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      return rejectWithValue(
        err.response?.data?.message || "Reset password failed"
      );
    }
  }
);

//get loged in user
export const getLoggedInUser = createAsyncThunk<
  User,
  void,
  { rejectValue: GetLoggedInUserError }
>("auth/getLoggedInUser", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<User>("/users/me");
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    const status = err.response?.status;
    const message = err.response?.data?.message || "Get logged in user failed";
    return rejectWithValue({ status, message });
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.message = null;
      Cookies.remove("accessToken");
    },
    setEmail: (state, action: PayloadAction<string>) => {
      state.email = action.payload;
    },
    setCode: (state, action: PayloadAction<string>) => {
      state.code = action.payload;
    },
    clearEmail: (state) => {
      state.email = null;
    },
    clearCode: (state) => {
      state.code = null;
    },
    clearMessage: (state) => {
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        loginUser.fulfilled,
        (state, action: PayloadAction<LoginResponse>) => {
          state.status = "succeeded";
          state.token = action.payload.accessToken;
          state.user = action.payload.user;
          Cookies.set("accessToken", action.payload.accessToken);
        }
      )
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unknown error";
      })
      //get logged in user
      .addCase(getLoggedInUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        getLoggedInUser.fulfilled,
        (state, action: PayloadAction<User>) => {
          state.status = "succeeded";
          state.loggedUser = action.payload;
        }
      )
      .addCase(getLoggedInUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message ?? "Unknown error";
      })
      //Register
      .addCase(registerUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        registerUser.fulfilled,
        (state, action: PayloadAction<RegisterResponse>) => {
          state.status = "succeeded";
          state.token = action.payload.accessToken;
          state.user = action.payload.user;
          Cookies.set("accessToken", action.payload.accessToken);
        }
      )
      .addCase(registerUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unknown error";
      })
      // Forgot Password
      .addCase(forgotPassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.message = null;
      })
      .addCase(
        forgotPassword.fulfilled,
        (state, action: PayloadAction<{ message: string }>) => {
          state.status = "succeeded";
          state.message = action.payload.message;
        }
      )
      .addCase(forgotPassword.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unknown error";
      })
      // Verify Code
      .addCase(verifyCode.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(verifyCode.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.message = action.payload.message;
      })
      .addCase(verifyCode.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unknown error";
      })
      //Confirm Reset Password
      .addCase(confirmResetPassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.message = null;
      })
      .addCase(
        confirmResetPassword.fulfilled,
        (state, action: PayloadAction<{ token: string }>) => {
          state.status = "succeeded";
          const token = action.payload.token;
          localStorage.setItem("token", token);
          state.message = "Token received";
        }
      )
      .addCase(confirmResetPassword.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unknown error";
      })
      // Reset Password
      .addCase(resetPassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.message = null;
      })
      .addCase(
        resetPassword.fulfilled,
        (state, action: PayloadAction<{ message: string }>) => {
          state.status = "succeeded";
          state.message = action.payload.message;
        }
      )
      .addCase(resetPassword.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unknown error";
      })
      .addCase(fetchPracticeTypes.pending, (state) => {
        state.practiceTypesStatus = "loading";
        state.practiceTypesError = null;
      })
      .addCase(
        fetchPracticeTypes.fulfilled,
        (state, action: PayloadAction<Option[]>) => {
          state.practiceTypesStatus = "succeeded";
          state.practiceTypes = action.payload;
        }
      )
      .addCase(fetchPracticeTypes.rejected, (state, action) => {
        state.practiceTypesStatus = "failed";
        state.practiceTypesError = action.payload ?? "Unknown error";
      });
  },
});

export const {
  logout,
  clearMessage,
  setEmail,
  setCode,
  clearEmail,
  clearCode,
} = authSlice.actions;
export default authSlice.reducer;
