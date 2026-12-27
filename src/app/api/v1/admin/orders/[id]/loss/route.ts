import { reportLossSchema } from "@/lib/validation/order";
import { ok, parseJson, withApi } from "@/server/http";
import { requireAdmin } from "@/server/session";
import { reportOrderLoss } from "@/server/services/admin-orders";

export const POST = withApi(async (request, ctx: RouteContext<"/api/v1/admin/orders/[id]/loss">) => {
  const admin = await requireAdmin(request);
  const input = await parseJson(request, reportLossSchema);
  return ok(await reportOrderLoss((await ctx.params).id, admin, input));
});
