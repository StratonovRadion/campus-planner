export type AppRoute =
  | '/'
  | '/settings'
  | '/task/new'
  | `/task/${string}`
  | `/task/edit/${string}`;
