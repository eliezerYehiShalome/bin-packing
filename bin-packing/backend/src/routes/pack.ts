import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { packShelf2D } from "../core/shelf";
import { packLayered3D } from "../core/layered3d";

const Zpos = z.coerce.number().positive();      // ממיר "120" -> 120
const Zqty = z.coerce.number().int().positive();

const Box2D = z.object({
  typeId: z.string(),
  width: Zpos,
  height: Zpos,
  qty: Zqty,
});
const Box3D = z.object({
  typeId: z.string(),
  width: Zpos,
  height: Zpos,
  depth: Zpos,
  qty: Zqty,
});

const Req2D = z.object({
  container: z.object({ width: Zpos, height: Zpos }),
  boxes: z.array(Box2D).min(1),
  algo: z.literal("SHELF_2D").optional(),
});
const Req3D = z.object({
  container: z.object({ width: Zpos, height: Zpos, depth: Zpos }),
  boxes: z.array(Box3D).min(1),
  algo: z.literal("LAYERED_SHELF_3D").optional(),
});

export async function registerPackRoute(app: FastifyInstance) {
  app.post("/api/pack", async (req, reply) => {
    const body = req.body as any;
    const is3D = body?.container?.depth != null || body?.boxes?.[0]?.depth != null;

    if (is3D) {
      const parse = Req3D.safeParse(body);
      if (!parse.success) return reply.code(400).send({ error: parse.error.flatten() });
      const { container, boxes } = parse.data;
      return reply.send(packLayered3D(container, boxes));
    } else {
      const parse = Req2D.safeParse(body);
      if (!parse.success) return reply.code(400).send({ error: parse.error.flatten() });
      const { container, boxes } = parse.data;
      return reply.send(packShelf2D(container, boxes));
    }
  });
}
