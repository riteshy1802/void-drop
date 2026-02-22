// src/app/store.js
import { configureStore } from '@reduxjs/toolkit';
import privacyReducer from './reducer/privacyStore';

const store = configureStore({
  reducer: {
    privacy: privacyReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;
