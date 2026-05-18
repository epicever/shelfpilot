import type { Role } from "./types";

export type Permission =
  | "tenant:create"
  | "tenant:brand"
  | "staff:manage"
  | "catalog:write"
  | "inventory:write"
  | "orders:fulfill"
  | "payments:checkout"
  | "payments:refund"
  | "reports:view";

const rolePermissions: Record<Role, Permission[]> = {
  "platform-owner": [
    "tenant:create",
    "tenant:brand",
    "staff:manage",
    "catalog:write",
    "inventory:write",
    "orders:fulfill",
    "payments:checkout",
    "payments:refund",
    "reports:view"
  ],
  "store-admin": [
    "tenant:brand",
    "staff:manage",
    "catalog:write",
    "inventory:write",
    "orders:fulfill",
    "payments:checkout",
    "payments:refund",
    "reports:view"
  ],
  manager: [
    "staff:manage",
    "catalog:write",
    "inventory:write",
    "orders:fulfill",
    "payments:checkout",
    "payments:refund",
    "reports:view"
  ],
  cashier: ["orders:fulfill", "payments:checkout"],
  stocker: ["inventory:write", "orders:fulfill"]
};

export function can(role: Role, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}

export function assertSameTenant(resourceTenantId: string, actorTenantId: string): void {
  if (resourceTenantId !== actorTenantId) {
    throw new Error("Tenant isolation violation");
  }
}

