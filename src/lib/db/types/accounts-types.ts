// This union restricts account roles to values supported by authorization.
// It differs from account interfaces because it defines role values, not account fields, which describe account data rather than authorization roles.
// Example use of this type is in authorization checks, which determine whether a signed-in account can manage accounts.
export type AccountRole = "USER" | "ADMIN";
