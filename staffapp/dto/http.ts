import type { components } from "./generated";

type EmptySuccess = components["responses"]["NullSuccess"]["content"]["application/json"];
type Failure = components["responses"]["Failure"]["content"]["application/json"];

export type ApiResponse<T> = (Omit<EmptySuccess, "data"> & { data: T }) | Failure;
