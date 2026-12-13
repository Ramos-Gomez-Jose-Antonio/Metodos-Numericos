"use strict";
mount({
    title: "Müller · raíces reales y complejas",
    fields: [
        { ...FX, def: "x^2+1" },
        ...["0", "1", "2"].map((def, i) => ({ id: "x" + i, label: "x" + i, def })),
    ],
    cols: ["i", "x₀", "x₁", "x₂", "x₃", "f(x₃)", "|Δx|"],
    run: (c) => {
        const fn = expression(c.raw("fx"), ["x"]).compile(), f = (x) => fn.evaluate({ x });
        const { add: A, subtract: S, multiply: M, divide: D, abs: B, sqrt, complex, } = math;
        let [u, v, w] = [0, 1, 2].map((i) => complex(c.n("x" + i), 0)), ok = false;
        const rows = [], points = [], str = (x) => math.format(x, { precision: 11 });
        for (let i = 1; i <= c.max; i++) {
            const a = f(u), b = f(v), d = f(w);
            if ([d, b, a].some((z) => B(z) === 0)) {
                w = B(d) === 0 ? w : B(b) === 0 ? v : u;
                rows.push([i, str(u), str(v), str(w), str(w), "0", 0]);
                points.push([math.re(w), math.im(w)]);
                ok = true;
                break;
            }
            const h = S(v, u), k = S(w, v);
            if (!B(h) || !B(k) || !B(S(w, u)))
                throw Error("Se requieren tres puntos distintos.");
            const q = D(S(d, b), k), r = D(S(q, D(S(b, a), h)), S(w, u)), s = A(q, M(k, r)), t = sqrt(S(M(s, s), M(4, M(d, r))));
            const den = B(A(s, t)) >= B(S(s, t)) ? A(s, t) : S(s, t);
            if (!B(den))
                throw Error("Denominador nulo. Cambia los puntos iniciales.");
            const delta = D(M(-2, d), den), p = A(w, delta), res = f(p);
            rows.push([
                i,
                str(u),
                str(v),
                str(w),
                str(p),
                str(res),
                finite(B(delta)),
            ]);
            points.push([math.re(p), math.im(p)]);
            u = v;
            v = w;
            w = p;
            if (B(res) === 0 || (B(delta) <= c.tol && B(res) <= c.tol)) {
                ok = true;
                break;
            }
        }
        return {
            rows,
            points,
            ok,
            msg: (ok ? "Raíz ≈ " : "Sin convergencia. Último valor ≈ ") +
                str(w) +
                "  |  Residuo = " +
                fmt(B(f(w))),
        };
    },
});
