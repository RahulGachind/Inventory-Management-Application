export enum Role {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export interface SuccessResponseModel {
  message: string;
  data?: any;
}

export interface FailureResponseModel {
  message: string;
  data?: any;
  errors?: any;
}
