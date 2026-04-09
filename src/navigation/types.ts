import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Add: undefined;
  Balances: undefined;
};

export type MainAppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  Profile: undefined;
  AddModal: undefined;
  EditProfile: undefined;
  ManageCategories: undefined;
  EditTransaction: { id: string };
};
