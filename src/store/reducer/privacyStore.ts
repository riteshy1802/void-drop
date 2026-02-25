import {createSlice} from "@reduxjs/toolkit"

export const privancySlice = createSlice({
    name:"privacy",
    initialState:{
        isSecret:false
    },
    reducers:{
        toggleSecret:(state)=>{
            state.isSecret = !state.isSecret
        },
        setSecret:(state, action)=>{
            state.isSecret = action.payload
        }
    }
});

export const {toggleSecret, setSecret} = privancySlice.actions;
export default privancySlice.reducer;

