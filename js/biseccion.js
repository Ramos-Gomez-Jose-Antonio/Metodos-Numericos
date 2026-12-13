"use strict";
mount({
    title: "Menú para método de Bisección",
    fields: [
        { ...FX, def: "-3*x^3-8*x^2+6" },
        { id: "a", label: "a", def: "0" },
        { id: "b", label: "b", def: "1" },
    ],
    cols: ["i", "a", "b", "c", "f(a)", "f(b)", "f(c)", "Cota (b−a)/2"],
    run: (c) => bracket(c, (a, b) => (a + b) / 2),
});
