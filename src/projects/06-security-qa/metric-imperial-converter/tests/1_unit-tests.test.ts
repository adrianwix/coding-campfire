import { describe, it } from 'vitest';
/*
*
*
*       FILL IN EACH UNIT TEST BELOW COMPLETELY
*       -----[Keep the tests in the same order!]----
*       (if additional are added, keep them at the very end!)
*/

import { assert } from "chai";
import ConvertHandler from "../src/controllers/convertHandler.ts";

const convertHandler = new ConvertHandler();

describe("Unit Tests", function() {
  describe("Function convertHandler.getNum(input)", function() {
    it("Whole number input", function () {
      const input = "32L";
      const inputReturn = convertHandler.getNum(input);
      assert.equal(inputReturn, 32);
    });

    it("Decimal Input", function () {
      const input = "32.5L";
      assert.equal(
        convertHandler.getNum(input),
        32.5,
        "Decimals are returned correctly"
      );
    });

    it("Fractional Input", function () {
      const input = "3/2L";
      assert.equal(convertHandler.getNum(input), 1.5);
    });

    it("Fractional Input w/ Decimal", function () {
      const input = "9.3/3L";
      assert.equal(convertHandler.getNum(input), 3.1);
    });

    it("Invalid Input (double fraction)", function () {
      const input = "9.3/3/2L";
      assert.equal(convertHandler.getNum(input), "invalid number");
    });

    it("No Numerical Input", function () {
      const input = "L";
      assert.equal(convertHandler.getNum(input), 1);
    });
  });

  describe("Function convertHandler.getUnit(input)", function() {
    it("For Each Valid Unit Inputs", function () {
      const input = [
        "gal",
        "l",
        "mi",
        "km",
        "lbs",
        "kg",
        "GAL",
        "L",
        "MI",
        "KM",
        "LBS",
        "KG"
      ];
      input.forEach(function (ele: string) {
        assert.equal(convertHandler.getUnit(ele), ele.toLowerCase());
      });
    });

    it("Unknown Unit Input", function () {
      assert.equal(convertHandler.getUnit("32csa"), "invalid unit");
    });
  });

  describe("Function convertHandler.getReturnUnit(initUnit)", function() {
    it("For Each Valid Unit Inputs", function () {
      const input = ["gal", "l", "mi", "km", "lbs", "kg"];
      const expect = ["l", "gal", "km", "mi", "kg", "lbs"];
      input.forEach(function (ele: string, i: number) {
        assert.equal(convertHandler.getReturnUnit(ele), expect[i]);
      });
    });
  });

  describe("Function convertHandler.spellOutUnit(unit)", function() {
    it("For Each Valid Unit Inputs", function () {
      const input = ["gal", "l", "mi", "km", "lbs", "kg"];
      const expect = ["l", "gal", "km", "mi", "kg", "lbs"];
      input.forEach(function (ele: string, i: number) {
        assert.equal(convertHandler.getReturnUnit(ele), expect[i]);
      });
    });
  });

  describe("Function convertHandler.convert(num, unit)", function() {
    it("Gal to L", function () {
      const input: [number, string] = [5, "gal"];
      const expected = 18.9271;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
    });

    it("L to Gal", function () {
      const input: [number, string] = [5, "l"];
      const expected = 1.32086;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
    });

    it("Mi to Km", function () {
      const input: [number, string] = [5, "mi"];
      const expected = 8.0467;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
    });

    it("Km to Mi", function () {
      const input: [number, string] = [5, "km"];
      const expected = 3.10686;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
    });

    it("Lbs to Kg", function () {
      const input: [number, string] = [5, "lbs"];
      const expected = 2.26796;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
    });

    it("Kg to Lbs", function () {
      const input: [number, string] = [5, "kg"];
      const expected = 11.02312;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
    });
  });
});
