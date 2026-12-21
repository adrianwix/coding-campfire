import { round } from "mathjs";

export type Unit = "l" | "gal" | "kg" | "lbs" | "mi" | "km";

export default class ConvertHandler {
  getNum(input: string): number | "invalid number" {
    let result: number | "invalid number";
    // Find index of unit
    const index = /[A-Za-z]/.exec(input)!.index;
    // If index === 0 there are no number. Default 1
    if (index === 0) {
      return 1;
    }
    // Let split the input copy it from 0 to Index
    const num = input.slice(0, index);

    if (input.indexOf("/") == -1) {
      result = Number(num);
    } else {
      const inputArr = num.split("/");
      if (inputArr.length > 2) {
        result = "invalid number";
      } else {
        result = Number(inputArr[0]) / Number(inputArr[1]);
      }
    }
    return result;
  }

  getUnit(input: string): Unit | "invalid unit" {
    const result = /[A-Za-z]*$/.exec(input)![0].toLowerCase();
    const units = ["l", "gal", "kg", "lbs", "mi", "km"];
    if (units.indexOf(result) === -1) {
      return "invalid unit";
    }
    return result as Unit;
  }

  getReturnUnit(initUnit: string): Unit | "invalid unit" {
    switch (initUnit.toLowerCase()) {
      case "gal":
        return "l";
      case "l":
        return "gal";
      case "lbs":
        return "kg";
      case "kg":
        return "lbs";
      case "mi":
        return "km";
      case "km":
        return "mi";
      default:
        return "invalid unit";
    }
  }

  spellOutUnit(unit: string): string | undefined {
    switch (unit) {
      case "gal":
        return "galones";
      case "l":
        return "litros";
      case "lbs":
        return "pounds";
      case "kg":
        return "kilograms";
      case "mi":
        return "miles";
      case "km":
        return "kilometers";
      default:
        return undefined;
    }
  }

  convert(initNum: number | string, initUnit: string): number {
    const galToL = 3.78541;
    const lbsToKg = 0.453592;
    const miToKm = 1.60934;
    let result: number;
    switch (initUnit) {
      case "gal":
        result = parseFloat(String(initNum)) * galToL;
        break;
      case "l":
        result = parseFloat(String(initNum)) / galToL;
        break;
      case "lbs":
        result = parseFloat(String(initNum)) * lbsToKg;
        break;
      case "kg":
        result = parseFloat(String(initNum)) / lbsToKg;
        break;
      case "mi":
        result = parseFloat(String(initNum)) * miToKm;
        break;
      case "km":
        result = parseFloat(String(initNum)) / miToKm;
        break;
      default:
        throw new Error("Invalid unit");
    }
    return round(result, 5);
  }

  getString(
    initNum: number | string,
    initUnit: string,
    returnNum: number | string,
    returnUnit: string,
  ): string {
    return (
      initNum.toString() +
      " " +
      this.spellOutUnit(initUnit) +
      " converts to " +
      returnNum.toString() +
      " " +
      this.spellOutUnit(returnUnit)
    );
  }
}
