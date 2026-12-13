"use strict";
mount({
    title: "Deflación por división sintética",
    fields: [
        {
            id: "p",
            label: "Coeficientes de mayor a menor grado",
            def: "1,-6,11,-6",
            wide: true,
        },
        { id: "x0", label: "Semilla de Newton", def: "0" },
    ],
    cols: ["k", "Raíz", "Iteraciones", "Resto", "Cociente"],
    run: (c) => {
        let a = c.list("p"), seed = c.n("x0"), rows = [], points = [];
        if (a.length < 2 || !a[0])
            throw Error("Usa un polinomio de grado positivo con coeficiente inicial distinto de cero.");
        while (a.length > 1) {
            let x = seed, i = 0;
            for (; i < c.max; i++) {
                const [v, d] = horner(a, x);
                if (v === 0)
                    break;
                if (!d) {
                    x += 0.1;
                    continue;
                }
                const step = v / d;
                x -= step;
                if (Math.abs(step) <= c.tol && Math.abs(horner(a, x)[0]) <= c.tol) {
                    i++;
                    break;
                }
            }
            const r = horner(a, x)[0];
            if (!Number.isFinite(r) || Math.abs(r) > c.tol)
                return {
                    rows,
                    points,
                    ok: false,
                    msg: "Newton no encontró otra raíz real. Prueba otra semilla o usa Müller. Coeficientes restantes: " +
                        a.map(fmt).join(", "),
                };
            a = deflate(a, x);
            points.push([x, 0]);
            rows.push([rows.length + 1, x, i, r, a.map(fmt).join(", ")]);
        }
        return {
            rows,
            points,
            msg: "Raíces reales ≈ " + points.map((p) => fmt(p[0])).join(", "),
        };
    },
});
