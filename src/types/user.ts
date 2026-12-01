export type User = Record<string, unknown> & {
  email?: string;
  name?: string;
  phone?: string;
};

export type AuthSession = {
  phone?: string;
  userData?: User;
};
