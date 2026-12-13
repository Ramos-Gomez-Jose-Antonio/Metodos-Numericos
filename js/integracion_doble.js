"use strict";
mount({
    title: "Menú para integración doble (Simpson 1/3)",
    iter: false,
    fields: DBLF,
    cols: DBLC,
    run: (c) => dbl(c, "s13"),
});
