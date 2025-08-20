import Fastify from "fastify";
import cors from "@fastify/cors";
import { registerPackRoute } from "./routes/pack";

const app = Fastify({ logger: true });

async function start() {
  // לאפשר הכל בפיתוח
  await app.register(cors, { origin: true, methods: ["POST","GET","OPTIONS"] });

  app.get("/", async () => ({ ok: true, service: "bin-packing-backend" }));
  await registerPackRoute(app);

  const PORT = Number(process.env.PORT || 3001);
  await app.listen({ port: PORT, host: "0.0.0.0" });
  console.log(`Backend running on http://localhost:${PORT}`);
}

start().catch(err => { app.log.error(err); process.exit(1); });
