import { connection } from "next/server";
import { env } from "@/config/env";
import { fail, ok } from "@/server/http";

/** Demo only: the presenter's desk needs the token to draw the QR. */
export async function GET() {
  await connection(); // read the env at request time, not at build
  return env.demoToken ? ok({ token: env.demoToken }) : fail("NoToken", "DEMO_TOKEN is not set", 404);
}
