"use strict";
mount({
    title: "Menú para método de Euler",
    iter: false,
    fields: ODEF.map((f, i) => ({
        ...f,
        def: ["3*t^2", "1", "3", "3", "20", "t^3+2"][i],
    })),
    cols: ODEC,
    run: (c) => ode(c, one((f, t, y, h) => y + h * f(t, y))),
});
