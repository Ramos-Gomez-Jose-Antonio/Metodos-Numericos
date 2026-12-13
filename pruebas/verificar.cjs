// Ejecutar con node pruebas/verificar.cjs desde la raíz del proyecto.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const mathCode = fs.readFileSync("vendor/math.js", "utf8");
const code = (name) => fs.readFileSync("js/" + name + ".js", "utf8");
const base = ["catalogo", "expresiones", "core", "ajustes", "grafica"]
  .map(code)
  .join("\n");
const configs = {};
const env = vm.createContext({ numbers: (s) => s.split(",").map(Number) });
env.mount = (cfg) => (env.cfg = cfg);
vm.runInContext(mathCode + "\n" + base, env);
function load(name) {
  env.method = name;
  vm.runInContext(
    code(name) +
      "\n;this.helpers={parseFn,graph,group:groups.findIndex(g=>g[1].includes(method))}",
    env,
  );
  return (configs[name] = { cfg: env.cfg, helpers: env.helpers });
}
function run(name, values = {}) {
  env.method = name;
  const {
    cfg,
    helpers: { parseFn, graph, group },
  } = configs[name] || load(name);
  const data = {
    ...Object.fromEntries(cfg.fields.map((f) => [f.id, f.def])),
    ...values,
  };
  const raw = (id) => String(data[id]);
  const c = {
    n: (id) => parseFn(raw(id), [])(),
    raw,
    list: (id) =>
      raw(id)
        .split(/[,;\s]+/)
        .filter(Boolean)
        .map(Number),
    fn: (id, v) => parseFn(raw(id), v),
    tol: values.tol ?? 1e-6,
    max: name === "cuadratura_adaptable" ? 14 : 100,
  };
  const r = cfg.run(c);
  assert.ok(r.ok !== false, name + " " + r.msg);
  assert.ok(
    r.rows.length > 0 &&
      r.rows.every((row) => row.length === (r.cols || cfg.cols).length),
    name,
  );
  assert.ok(graph(c, r, group).includes("<svg"), name);
  return r;
}
for (const file of fs
  .readdirSync(".")
  .filter((f) => f.endsWith(".html") && f !== "index.html")) {
  try {
    const r = run(file.slice(0, -5));
    console.log(file, r.msg.slice(0, 74));
  } catch (e) {
    console.error(file, e.message);
    process.exitCode = 1;
  }
}
const close = (a, b, tol = 1e-9) =>
  assert.ok(Math.abs(a - b) <= tol, a + " ≠ " + b);
const end = (id, args) => run(id, args).rows.at(-1);
close(end("biseccion")[3], 0.763575553894043);
close(end("richardson").at(-1), 1.91360937762);
close(end("romberg").at(-1), 195507171.45760474, 1e-5);
close(end("euler")[2], 27.81);
close(end("adams_bashforth", { ord: 3 })[2], 5.31956404228);
close(end("adams_moulton")[2], 5.30520169463);
close(end("rk4_sistema")[2], -0.55375121308);
close(end("rk4_sistema")[3], 1.58675043141);
close(run("lineal").model(0), -0.36);
close(run("lineal").model(1), 1.53818181818 - 0.36);
close(
  run("exponencial").model(2),
  Math.exp(1.122489190973262 + 2 * 0.5057196034329046),
);
const tree = run("cuadratura_adaptable", { fx: "x^3", a: 0, b: 1 });
assert.equal(tree.rows.length, 15);
close(
  tree.rows.reduce((sum, row) => sum + (row[9] || 0), 0),
  0.25,
);
close(end("biseccion", { fx: "x", a: 0, b: 1 })[3], 0);
close(end("newton_raphson", { fx: "x^2", x0: 0 })[4], 0);
close(end("rkf", { b: 0.01 })[1], 0.01);
close(
  end("rk4_sistema", { eqs: "y2;-y1", y0: "1,0", b: "2*pi", N: 200 })[2],
  1,
  1e-7,
);
close(end("maclaurin", { fx: "exp(x)", n: 4, xe: 1 })[4], 65 / 24);
close(run("muller", { fx: "x^2+1" }).points.at(-1)[1] ** 2, 1);
close(
  run("integracion_doble").rows.reduce((s, p) => s + (p[4] * p[5]) / 4, 0),
  1 / 8,
);
close(
  run("gauss", { fx: "x^5", a: 0, b: 1, n: 3 }).rows.reduce(
    (s, p) => s + p[5] / 2,
    0,
  ),
  1 / 6,
);
close(run("derivacion", { fx: "x^4", x0: 1 }).rows.at(-1)[2], 4);
close(run("continuo", { fx: "x^2+3", grado: 2 }).model(1), 4);
assert.throws(() => run("lagrange", { xs: "1,1", ys: "1,2" }), /distintos/);
assert.throws(() => run("simpson", { n: 5 }), /par/);
assert.throws(() => run("lu", { mat: "1,2;2,4", rhs: "1,2" }), /singular/);
assert.throws(() => run("steffensen", { gx: "x+1" }), /cero/);
assert.throws(() => run("exponencial", { ys: "1,2,3,4,-1" }), /logaritmo/);
if (!process.exitCode) console.log("Ejemplos y comprobaciones correctos.");
