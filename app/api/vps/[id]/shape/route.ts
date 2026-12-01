import { apiGet, requireRouteParam } from "@/lib/api/handlers";
import { getPayloadShapes } from "@/lib/virtualizor/actions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Authenticated diagnostic: response structure only (key paths and types), never values. */
export const GET = apiGet(async (_request, context) => getPayloadShapes(await requireRouteParam(context, "id")));
