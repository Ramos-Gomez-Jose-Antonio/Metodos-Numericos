mount({
  title: titles[method],
  iter: false,
  fields: ODEF,
  cols: ODEC,
  run: (c) =>
    ode(
      c,
      one((f, t, y, h) => {
        const k = f(t, y);
        return y + (h * (k + f(t + h, y + h * k))) / 2;
      }),
    ),
});
