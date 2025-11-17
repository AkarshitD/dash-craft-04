import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { clearStorage } from "@/utils/common";
import store, { AppDisptach, RootState } from "@/redux/store";
import { AuthServices } from "@/services"; // 👈 make sure this has Logout()

// Define your Auth state
interface AuthState {
    userData: Record<string, any>;
}

const initialState: AuthState = {
    userData: {},
};

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginAction: (state, action: PayloadAction<Record<string, any>>) => {
            state.userData = { ...action.payload };
        },
        logoutAction: (state) => {
            state.userData = {};
        },

    },
});

export const { loginAction, logoutAction } = authSlice.actions;

/**
 * Login Action
 */
export const login =
    (data: Record<string, any>) => async (dispatch: AppDisptach) => {
        try {
            dispatch(loginAction(data));
        } catch (error) {
            console.log("Login failed:", error);
        }
    };

/**
 * Logout Action (with API + storage clear + redirect)
 */
export const logout = () => async (dispatch: AppDisptach) => {
  try {

    dispatch(logoutAction());
    clearStorage();
    window.location.href = "/login";
  } catch (error) {
    console.log("Logout error:", error);
    dispatch(logoutAction());
    clearStorage();
    window.location.href = "/login";
  }
};




// Selector
export const selectUserData = (state: RootState) => state?.auth?.userData;

export default authSlice.reducer;
