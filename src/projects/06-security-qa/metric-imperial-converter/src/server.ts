import app from "./app.ts";

const port = Number(process.env.PORT ?? 3061);
app.listen(port, () => {
  console.log("Listening on port " + port);
});
