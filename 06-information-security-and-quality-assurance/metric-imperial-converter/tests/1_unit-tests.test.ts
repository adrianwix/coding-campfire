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

suite("Unit Tests", function() {
  suite("Function convertHandler.getNum(input)", function() {
    test("Whole number input", function (done: Mocha.Done) {
      const input = "32L";
      const inputReturn = convertHandler.getNum(input);
      assert.equal(inputReturn, 32);
      done();
    });

    test("Decimal Input", function (done: Mocha.Done) {
      const input = "32.5L";
      assert.equal(
        convertHandler.getNum(input),
        32.5,
        "Decimals are returned correctly"
      );
      done();
    });

    test("Fractional Input", function (done: Mocha.Done) {
      const input = "3/2L";
      assert.equal(convertHandler.getNum(input), 1.5);
      done();
    });

    test("Fractional Input w/ Decimal", function (done: Mocha.Done) {
      const input = "9.3/3L";
      assert.equal(convertHandler.getNum(input), 3.1);
      done();
    });

    test("Invalid Input (double fraction)", function (done: Mocha.Done) {
      const input = "9.3/3/2L";
      assert.equal(convertHandler.getNum(input), "invalid number");
      done();
    });

    test("No Numerical Input", function (done: Mocha.Done) {
      const input = "L";
      assert.equal(convertHandler.getNum(input), 1);
      done();
    });
  });

  suite("Function convertHandler.getUnit(input)", function() {
    test("For Each Valid Unit Inputs", function (done: Mocha.Done) {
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
      done();
    });

    test("Unknown Unit Input", function (done: Mocha.Done) {
      assert.equal(convertHandler.getUnit("32csa"), "invalid unit");
      done();
    });
  });

  suite("Function convertHandler.getReturnUnit(initUnit)", function() {
    test("For Each Valid Unit Inputs", function (done: Mocha.Done) {
      const input = ["gal", "l", "mi", "km", "lbs", "kg"];
      const expect = ["l", "gal", "km", "mi", "kg", "lbs"];
      input.forEach(function (ele: string, i: number) {
        assert.equal(convertHandler.getReturnUnit(ele), expect[i]);
      });
      done();
    });
  });

  suite("Function convertHandler.spellOutUnit(unit)", function() {
    test("For Each Valid Unit Inputs", function (done: Mocha.Done) {
      const input = ["gal", "l", "mi", "km", "lbs", "kg"];
      const expect = ["l", "gal", "km", "mi", "kg", "lbs"];
      input.forEach(function (ele: string, i: number) {
        assert.equal(convertHandler.getReturnUnit(ele), expect[i]);
      });
      done();
    });
  });

  suite("Function convertHandler.convert(num, unit)", function() {
    test("Gal to L", function (done: Mocha.Done) {
      const input: [number, string] = [5, "gal"];
      const expected = 18.9271;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
      done();
    });

    test("L to Gal", function (done: Mocha.Done) {
      const input: [number, string] = [5, "l"];
      const expected = 1.32086;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
      done();
    });

    test("Mi to Km", function (done: Mocha.Done) {
      const input: [number, string] = [5, "mi"];
      const expected = 8.0467;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
      done();
    });

    test("Km to Mi", function (done: Mocha.Done) {
      const input: [number, string] = [5, "km"];
      const expected = 3.10686;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
      done();
    });

    test("Lbs to Kg", function (done: Mocha.Done) {
      const input: [number, string] = [5, "lbs"];
      const expected = 2.26796;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
      done();
    });

    test("Kg to Lbs", function (done: Mocha.Done) {
      const input: [number, string] = [5, "kg"];
      const expected = 11.02312;
      assert.approximately(
        convertHandler.convert(input[0], input[1]),
        expected,
        0.1
      ); //0.1 tolerance
      done();
    });
  });
});
