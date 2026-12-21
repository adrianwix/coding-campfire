import type { Express, Request, Response } from "express";
import ConvertHandler from "../controllers/convertHandler.ts";

export default function apiRoutes(app: Express): void {
  const convertHandler = new ConvertHandler();

  app.route("/api/convert").get((req: Request, res: Response) => {
    const input = req.query.input as string;
    const initNum = convertHandler.getNum(input);
    const initUnit = convertHandler.getUnit(input);
    // Handling invalid query
    if (initUnit === "invalid unit" && initNum === "invalid number") {
      return res.status(400).send("invalid number and unit");
    } else if (initNum === "invalid number") {
      return res.status(400).send(initNum);
    } else if (initUnit === "invalid unit") {
      return res.status(400).send(initUnit);
    }
    const returnNum = convertHandler.convert(initNum, initUnit);
    const returnUnit = convertHandler.getReturnUnit(initUnit);
    const string = convertHandler.getString(initNum, initUnit, returnNum, returnUnit);

    res.json({ initNum, initUnit, returnNum, returnUnit, string });
  });
}
