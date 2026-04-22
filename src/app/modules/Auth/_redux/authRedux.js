import { persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { put, takeLatest } from "redux-saga/effects";
import { getUserByToken } from "./authCrud";

export const actionTypes = {
  Login: "[Login] Action",
  Logout: "[Logout] Action",
  Register: "[Register] Action",
  UserRequested: "[Request User] Action",
  UserLoaded: "[Load User] Auth API",
  SetUser: "[Set User] Action",
  ShowIntroStep: "[ShowIntroStep] Action",
  HideIntroStep: "[HideIntroStep] Action",
  ShowReleaseNoti: "[ShowReleaseNoti] Action",
  HideReleaseNoti: "[HideReleaseNoti] Action",
  ShowOnboardAction: "[ShowOnboardNoti] Action",
  HideOnboardAction: "[HideOnboardAction] Action",
  ShowFeatureAction: "[ShowFeatureAction] Action",
  HideFeatureAction: "[HideFeatureAction] Action",
  ShowScreenAction: "[ShowScreenAction] Action",
  HideScreenAction: "[HideScreenAction] Action",
  ShowTour: "[ShowTour] Action",
  ClearPendingTour: "[ClearPendingTour] Action",
  ShowError: "[ShowError] Action",
};

const initialAuthState = {
  user: undefined,
  onboardingState: {
    show: false
  },
  pendingTour: {},
  authToken: undefined,
  showIntroStep: false,
  showReleaseNoti: false,
  showError: []
};

export const reducer = persistReducer(
  { storage, key: "v726-upbase-auth", whitelist: ["authToken"] },
  (state = initialAuthState, action) => {
    switch (action.type) {
      case actionTypes.Login: {
        const { authToken } = action.payload;

        return { ...state, authToken, user: undefined };
      }

      case actionTypes.Register: {
        const { authToken } = action.payload;

        return { ...state, authToken, user: undefined };
      }

      case actionTypes.Logout: {
        // TODO: Change this code. Actions in reducer aren't allowed.
        localStorage.removeItem('jwt')
        localStorage.removeItem('info_sub_user')
        localStorage.removeItem('refresh_token')
        const stateReleaseAll = JSON.parse(localStorage.getItem('stateRelease') || '{}');
        const stateReleaseLocal = stateReleaseAll[state?.user?.sme_id] || {};
        if (!stateReleaseLocal?.isHiden && !!state?.user?.sme_id) {
          stateReleaseAll[state?.user?.sme_id] = {
              last_version_id: null,
              isHiden: false
          };
          localStorage.setItem('stateRelease', JSON.stringify(stateReleaseAll));                        
        }
        return initialAuthState;
      }

      case actionTypes.UserLoaded: {
        const { user } = action.payload;
        return { ...state, user };
      }

      case actionTypes.SetUser: {
        const { user } = action.payload;
        return { ...state, user };
      }

      case actionTypes.ShowIntroStep: {        
        return { ...state, showIntroStep: true };
      }

      case actionTypes.HideReleaseNoti: {    
        return { ...state, showReleaseNoti: false };
      }

      case actionTypes.HideIntroStep: {
        return { ...state, showIntroStep: false };
      }

      case actionTypes.ShowReleaseNoti: {        
        return { ...state, showReleaseNoti: true };
      }
      case actionTypes.ShowOnboardAction: {  
        const { currentFeature, currentStep } = action.payload;      
        return { ...state, onboardingState: {
            show: true,
            currentFeature,
            currentStep
        }};
      }
      case actionTypes.HideFeatureAction: {  
        return { ...state, onboardingState: {
            show: true,
            currentFeature : null,
        }};
      }

      case actionTypes.HideOnboardAction: {  
        return { ...state, onboardingState: {
            ...state.onboardingState,
            show: false,
        }};
      }

      case actionTypes.ShowScreenAction: {  
        const { currentStep } = action.payload;      
        return { ...state, onboardingState: {
            ...state.onboardingState,
            currentStep
        }};
      }

      case actionTypes.ShowTour: {  
        const { currentStep } = action.payload;      
        return { ...state, pendingTour: {
          op_o_screen_id: currentStep
        }};
      }

      case actionTypes.ClearPendingTour: {  
        return { ...state, pendingTour: {}};
      }
      case actionTypes.ShowError: {  
        const { currentStep } = action.payload;      
        console.log(state)
        return { ...state, showError: [...state?.showError, currentStep]};
      }

      default:
        return state;
    }
  }
);

export const actions = {
  login: (authToken) => ({ type: actionTypes.Login, payload: { authToken } }),
  register: (authToken) => ({
    type: actionTypes.Register,
    payload: { authToken },
  }),
  logout: () => ({ type: actionTypes.Logout }),
  requestUser: (user) => ({
    type: actionTypes.UserRequested,
    payload: { user },
  }),
  fulfillUser: (user) => ({ type: actionTypes.UserLoaded, payload: { user } }),
  setUser: (user) => ({ type: actionTypes.SetUser, payload: { user } }),
  showOnboard: (currentFeature, currentStep) => ({ type: actionTypes.ShowOnboardAction, payload: { currentFeature, currentStep } }),
  showScreen: (currentStep) => ({ type: actionTypes.ShowScreenAction, payload: { currentStep } }),
  showTour: (currentStep) => ({ type: actionTypes.ShowTour, payload: { currentStep } }),
  clearPendingTour: () => ({ type: actionTypes.ClearPendingTour}),
  hideOnboard: () => ({ type: actionTypes.HideOnboardAction}),
  hideFeature: () => ({ type: actionTypes.HideFeatureAction}),
  showIntroStep: () => ({ type: actionTypes.ShowIntroStep }),
  hideIntroStep: () => ({ type: actionTypes.HideIntroStep }),
  showReleaseNoti: () => ({ type: actionTypes.ShowReleaseNoti }),
  hideReleaseNoti: () => ({ type: actionTypes.HideReleaseNoti }),
  showError: (currentStep) => ({ type: actionTypes.ShowError, payload: {currentStep} }),
};

export function* saga() {
  yield takeLatest(actionTypes.Login, function* loginSaga(action) {
    localStorage.setItem('jwt', action.payload.authToken)
    yield put(actions.requestUser());
  });

  yield takeLatest(actionTypes.Register, function* registerSaga(action) {
    localStorage.setItem('jwt', action.payload.authToken)
    yield put(actions.requestUser());
  });

  yield takeLatest(actionTypes.UserRequested, function* userRequested() {
    const userMe = yield getUserByToken();
    yield put(actions.fulfillUser(userMe));
  });
}
