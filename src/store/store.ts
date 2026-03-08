// src/app/store.js
import { configureStore } from '@reduxjs/toolkit';
import privacyReducer from './reducer/privacyStore';
import deviceReducer from './reducer/deviceStore';

const store = configureStore({
  reducer: {
    privacy: privacyReducer,
    device: deviceReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;
