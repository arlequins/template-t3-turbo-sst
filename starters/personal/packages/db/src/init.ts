import { localDatabase } from "./postgres";

const url = process.env.LOCAL_DATABASE_URL;
if (!url) throw new Error("Set LOCAL_DATABASE_URL for a dedicated local database");
const db = localDatabase(url);
try {
  await db.initialize();
} finally {
  await db.close();
}
