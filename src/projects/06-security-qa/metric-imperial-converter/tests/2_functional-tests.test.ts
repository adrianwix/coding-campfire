import { describe, it } from 'vitest';
import chaiHttp, { request } from "chai-http";
import * as chai from "chai";
import app from "../src/app.ts";

const assert = chai.assert;
chai.use(chaiHttp);

describe("Functional Tests", function () {
  describe("Routing Tests", function () {
    describe("GET /api/convert => conversion object", function () {
      it("Convert 10L (valid input)", async function () {
        const res = await request.execute(app).get("/api/convert").query({ input: "10L" });
        assert.equal(res.status, 200);
        assert.equal(res.body.initNum, 10);
        assert.equal(res.body.initUnit, "l");
        assert.approximately(res.body.returnNum, 2.64172, 0.1);
        assert.equal(res.body.returnUnit, "gal");
      });

      it("Convert 32g (invalid input unit)", async function () {
        const res = await request.execute(app).get("/api/convert").query({ input: "32g" });
        assert.equal(res.status, 400);
        assert.equal(res.text, "invalid unit");
      });

      it("Convert 3/7.2/4kg (invalid number)", async function () {
        const res = await request.execute(app).get("/api/convert").query({ input: "32/12/4l" });
        assert.equal(res.status, 400);
        assert.equal(res.text, "invalid number");
      });

      it("Convert 3/7.2/4kilomegagram (invalid number and unit)", function () {
      });

      it("Convert kg (no number)", async function () {
        const res = await request.execute(app).get("/api/convert").query({ input: "kg" });
        assert.equal(res.status, 200);
        assert.equal(res.body.initNum, 1);
        assert.equal(res.body.initUnit, "kg");
        assert.approximately(res.body.returnNum, 2.20462, 0.1);
        assert.equal(res.body.returnUnit, "lbs");
      });
    });
  });
});
