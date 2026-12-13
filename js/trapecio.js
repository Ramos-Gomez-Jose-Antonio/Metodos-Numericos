"use strict";
mount({
    title: "Menú para método del Trapecio",
    iter: false,
    fields: QF.slice(0, 3).map((f, i) => ({ ...f, def: ["x^2", "0", "1"][i] })),
    cols: COMPC,
    run: (c) => comp(c, "t", 1),
});
