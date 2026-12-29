import { mongodbCompass } from "./mongodbCompass";
import { mongodbDocker } from "./mongodbDocker";
import { postgresqlDocker } from "./postgresqlDocker";
import { postgresqlPgadmin } from "./postgresqlPgadmin";
import type { SetupGuide } from "./types";

/** All guides, in tab order. */
export const setupGuides: SetupGuide[] = [postgresqlPgadmin, postgresqlDocker, mongodbCompass, mongodbDocker];

export function findSetupGuide(id: string | undefined) {
  return setupGuides.find((guide) => guide.id === id);
}
