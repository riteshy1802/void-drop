import {createSlice} from "@reduxjs/toolkit"

export const privancySlice = createSlice({
    name:"privacy",
    initialState:{
        isSecret:false
    },
    reducers:{
        toggleSecret:(state)=>{
            state.isSecret = !state.isSecret
        }
    }
});

export const {toggleSecret} = privancySlice.actions;
export default privancySlice.reducer;

