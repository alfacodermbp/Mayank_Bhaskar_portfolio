const {
  MongoMemoryServer,
} = require("../.research/mongo/node_modules/mongodb-memory-server-core");
const { randomUUID } = require("node:crypto");
const http = require("node:http");
const assert = require("node:assert/strict");
const fs = require("fs");
async function check() {
  const db = await MongoMemoryServer.create({ instance: { ip: "127.0.0.1" } });
  let app, server;
  try {
    Object.assign(process.env, {
      NODE_ENV: "production",
      MONGODB_URI: db.getUri("portfolio_test"),
      ADMIN_SECRET: randomUUID(),
      RESEND_API_KEY: "",
      GEMINI_API_KEY: "",
      LOCAL_STORE: "0",
    });
    const origin = "http://127.0.0.1:3016";
    app = require("next")({ dev: false, hostname: "127.0.0.1", port: 3016 });
    await app.prepare();
    server = http.createServer(app.getRequestHandler());
    await new Promise((resolve) => server.listen(3016, "127.0.0.1", resolve));
    let cookie = "";
    const post = (route, data) =>
      fetch(origin + route, {
        method: "POST",
        headers: { origin, cookie },
        body: JSON.stringify(data),
      });
    const admin = (action, value) => post("/api/admin", { action, value });
    const login = await admin("login", process.env.ADMIN_SECRET);
    assert.equal(login.status, 200);
    cookie = login.headers.get("set-cookie").split(";")[0];
    const r = await fetch(origin + "/api/media", {
      method: "POST",
      headers: { origin, cookie, "Content-Type": "image/webp" },
      body: fs.readFileSync("public/sky-small.webp"),
    });
    assert.equal(r.status, 200);
    const { image } = await r.json();
    const item = {
      id: "test",
      kind: "Gallery",
      title: "Test",
      summary: "Test",
      body: "",
      category: "",
      tags: "",
      repo: "",
      image,
      published: false,
    };
    assert.equal((await admin("save", item)).status, 200);
    assert.equal((await fetch(origin + image)).status, 404);
    assert.equal(
      (await admin("save", { ...item, published: true })).status,
      200,
    );
    assert.equal((await fetch(origin + image)).status, 200);
    assert.equal((await admin("delete", "test")).status, 200);
    assert.equal((await fetch(origin + image)).status, 404);
    const msg = {
      email: "test@example.org",
      subject: "Test",
      message: "Local verification",
      name: "Test",
    };
    assert.equal((await post("/api/contact", msg)).status, 201);
    assert.equal((await post("/api/contact", msg)).status, 409);
    const inbox = await (
      await fetch(origin + "/api/admin", { headers: { cookie } })
    ).json();
    assert.equal(inbox.messages.length, 1);
    assert.equal(
      (await admin("discard", inbox.messages[0]._id.slice(9))).status,
      200,
    );
    console.log(
      "MongoDB authenticated CRUD, GridFS publication controls, contact persistence, duplicate rejection and deletion passed.",
    );
  } finally {
    server?.close();
    await app?.close();
    await db.stop();
  }
}
check()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
