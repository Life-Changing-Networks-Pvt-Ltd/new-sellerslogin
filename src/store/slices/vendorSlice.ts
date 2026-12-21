import { registrationApiUrl as BASE_URL } from "@/config/registration-api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";





// ------------------------------
// Async Thunk
// ------------------------------
export const updateVendorBusiness = createAsyncThunk(
  "vendor/updateBusiness",
  async (
    {

      formData,
      tokenOverride,
    }: {

      formData: FormData;
      tokenOverride?: string;
    },
    { rejectWithValue, getState }
  ) => {
    try {
      const state: any = getState();
      const token = tokenOverride || state?.auth?.token;
    const response = await axios.put(
      `${BASE_URL}/vendors/business`,
      formData,
      {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("Business update response:", response,response.data);
      return response.data;
    } catch (error: any) {
      const responseData = error?.response?.data || {};
      const backendMessage =
        typeof responseData?.message === "string" ? responseData.message.trim() : "";
      const backendError =
        typeof responseData?.error === "string" ? responseData.error.trim() : "";

      let parsedMessage = backendMessage || backendError;

      if (!parsedMessage || /^server error$/i.test(parsedMessage)) {
        parsedMessage = backendError || backendMessage;
      }

      const duplicateSource = `${backendMessage} ${backendError}`.toLowerCase();
      if (
        duplicateSource.includes("e11000") ||
        duplicateSource.includes("duplicate key")
      ) {
        if (duplicateSource.includes("gst_number")) {
          parsedMessage =
            "GST number already exists. Please use a different GST number.";
        } else if (duplicateSource.includes("pan_number")) {
          parsedMessage =
            "PAN number already exists. Please use a different PAN number.";
        } else if (duplicateSource.includes("email")) {
          parsedMessage = "Email is already registered with another vendor.";
        } else if (duplicateSource.includes("phone")) {
          parsedMessage = "Phone number is already registered with another vendor.";
        } else {
          parsedMessage =
            "Duplicate value found. Please use a different value and try again.";
        }
      }

      return rejectWithValue(
        parsedMessage || "Failed to update business details"
      );
    }
  }
);

// ------------------------------
// Slice
// ------------------------------
interface VendorState {
  loading: boolean;
  success: boolean;
  error: string | null;
  business: any | null;
}

const initialState: VendorState = {
  loading: false,
  success: false,
  error: null,
  business: null,
};

const vendorBusinessSlice = createSlice({
  name: "vendorBusiness",
  initialState,
  reducers: {
    resetBusinessState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateVendorBusiness.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateVendorBusiness.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.business = action.payload;
      })
      .addCase(updateVendorBusiness.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetBusinessState } = vendorBusinessSlice.actions;
export default vendorBusinessSlice.reducer;
