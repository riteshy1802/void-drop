import { createSlice } from "@reduxjs/toolkit";

export const deviceSlice = createSlice({
  name: "device",
  initialState: {
    isMobile: false
  },
  reducers: {
    setIsMobile: (state, action) => {
      state.isMobile = action.payload;
    }
  }
});

export const { setIsMobile } = deviceSlice.actions;
export default deviceSlice.reducer;
