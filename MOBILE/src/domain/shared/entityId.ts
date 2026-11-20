// ADR-MO-002 Decision 9 C1: client-generated UUIDv4 for every syncable entity and ledger event.
declare const entityIdBrand: unique symbol;
export type EntityId = string & { readonly [entityIdBrand]: true };

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function isEntityId(value: string): value is EntityId {
  return UUID_V4.test(value);
}
