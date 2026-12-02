export type DataCollectionField = {
  type: "string" | "integer" | "number" | "boolean" | "object" | "array";
  required: boolean;
  nullable: boolean;
};

export type DataCollection = {
  id: string;
  key: string;
  name: string;
  kind: "user" | "shared";
  read_access: "none" | "owner" | "authenticated";
  write_access: "none" | "owner" | "authenticated";
  version: number;
  created_at: number;
  updated_at: number;
  archived_at: number | null;
  schema: Record<string, DataCollectionField> | null;
};

export type DataRow = {
  id: string;
  collection_id: string;
  owner_id: string | null;
  data: Record<string, unknown>;
  version: number;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
};

export type CreateDataRow = {
  request_id: string;
  expected_collection_version: number;
  data: DataRow["data"];
};

export type ReplaceDataRow = CreateDataRow & {
  expected_version: number;
};

export type DeleteDataRow = {
  request_id: string;
  expected_collection_version: number;
  expected_version: number;
  acknowledge: true;
};
