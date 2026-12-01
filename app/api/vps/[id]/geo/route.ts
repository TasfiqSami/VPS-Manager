import { apiGet, requireRouteParam } from "@/lib/api/handlers";
import { lookupIp } from "@/lib/geo/ip-lookup";
import { getVpsInfo } from "@/lib/virtualizor/actions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Region / ISP / ASN for the VPS's primary public IP (third-party lookup, cached 24h). */
export const GET = apiGet(async (_request, context) => {
  const info = await getVpsInfo(await requireRouteParam(context, "id"));
  return { geo: await lookupIp(info.ips[0] ?? info.ipv6[0]) };
});
