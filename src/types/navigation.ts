export type AppRoute =
  | '/'
  | '/login'
  | '/settings'
  | '/task/new'
  | `/task/${string}`
  | `/task/edit/${string}`;
