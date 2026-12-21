import app from "./app.ts";
import { connectDb } from "./db.ts";

const port = Number(process.env.PORT ?? 3062);

await connectDb();
app.listen(port, () => {
  console.log("Listening on port " + port);
});
