/*
*
*
*       FILL IN EACH FUNCTIONAL TEST BELOW COMPLETELY
*       -----[Keep the tests in the same order!]-----
*       (if additional are added, keep them at the very end!)
*/

import chaiHttp, { request } from "chai-http";
import * as chai from "chai";
import { assert } from "chai";
import app from "../src/app.ts";
import { connectDb, disconnectDb } from "../src/db.ts";

chai.use(chaiHttp);

suite("Functional Tests", function () {
  suiteSetup(async function () {
    this.timeout(60000);
    await connectDb();
  });

  suiteTeardown(async function () {
    await disconnectDb();
  });

  suite("POST /api/issues/{project} => object with issue data", function () {
    test("Every field filled in", async function () {
      const res = await request.execute(app).post("/api/issues/test").send({
        issue_title: "Title",
        issue_text: "text",
        created_by: "Functional Test - Every field filled in",
        assigned_to: "Chai and Mocha",
        status_text: "In QA",
      });
      assert.equal(res.status, 200);
      assert.equal(res.body.issue_title, "Title");
      assert.equal(res.body.issue_text, "text");
      assert.equal(res.body.created_by, "Functional Test - Every field filled in");
      assert.equal(res.body.assigned_to, "Chai and Mocha");
      assert.equal(res.body.status_text, "In QA");
    });

    test("Required fields filled in", async function () {
      const res = await request.execute(app).post("/api/issues/test").send({
        issue_title: "Title",
        issue_text: "text",
        created_by: "Functional Test - Required fields filled in",
      });
      assert.equal(res.status, 200);
      assert.equal(res.body.issue_title, "Title");
      assert.equal(res.body.issue_text, "text");
      assert.equal(res.body.created_by, "Functional Test - Required fields filled in");
    });

    test("Missing required fields", async function () {
      const res = await request.execute(app).post("/api/issues/test").send({
        issue_title: "Title",
      });
      assert.equal(res.status, 404);
      assert.equal(res.body._message, "Project validation failed");
    });
  });

  suite("PUT /api/issues/{project} => text", function () {
    test("No body", async function () {
      const res = await request.execute(app).put("/api/issues/test").send({});
      assert.equal(res.status, 400);
      assert.equal(res.text, "no updated field sent");
    });

    test("One field to update", async function () {
      const res = await request.execute(app).put("/api/issues/test").send({
        _id: "5ba2a982609fa316a069dc56",
        issue_title: "Created 3 updated test",
      });
      assert.equal(res.status, 200);
      assert.equal(res.body.message, "successfully updated");
      assert.equal(res.body.updatedFields, 2);
    });

    test("Multiple fields to update", async function () {
      const res = await request.execute(app).put("/api/issues/test").send({
        _id: "5ba2a982609fa316a069dc56",
        issue_title: "Created 3 updated test",
        issue_text: "Lorem Ipsum 3 updated",
      });
      assert.equal(res.status, 200);
      assert.equal(res.body.message, "successfully updated");
      assert.equal(res.body.updatedFields, 3);
    });
  });

  suite("GET /api/issues/{project} => Array of objects with issue data", function () {
    test("No filter", async function () {
      const res = await request.execute(app).get("/api/issues/test");
      assert.equal(res.status, 200);
      assert.isArray(res.body);
      assert.property(res.body[0], "_id");
      assert.property(res.body[0], "issue_title");
      assert.property(res.body[0], "issue_text");
      assert.property(res.body[0], "created_on");
      assert.property(res.body[0], "updated_on");
      assert.property(res.body[0], "created_by");
      assert.property(res.body[0], "open");
      if (res.body[0].assigned_to) {
        assert.property(res.body[0], "assigned_to");
      }
      if (res.body[0].status_text) {
        assert.property(res.body[0], "status_text");
      }
    });

    test("One filter", async function () {
      const res = await request.execute(app).get("/api/issues/test?issue_title=Title");
      assert.equal(res.status, 200);
      assert.isArray(res.body);
      assert.equal(res.body[0].issue_title, "Title");
    });

    test("Multiple filters (test for multiple fields you know will be in the db for a return)", async function () {
      const res = await request
        .execute(app)
        .get("/api/issues/test?issue_title=Title&issue_text=text&open=true");
      assert.equal(res.status, 200);
      assert.isArray(res.body);
      assert.equal(res.body[0].issue_title, "Title");
      assert.equal(res.body[0].issue_text, "text");
      assert.equal(res.body[0].open, true);
    });
  });

  suite("DELETE /api/issues/{project} => text", function () {
    test("No _id", async function () {
      const res = await request.execute(app).delete("/api/issues/test");
      assert.equal(res.status, 400);
      assert.equal(res.text, "_id error");
    });

    test("Valid _id", async function () {
      const list = await request.execute(app).get("/api/issues/test");
      const id = list.body[0]._id;
      const res = await request.execute(app).delete("/api/issues/test").send({ _id: id });
      assert.equal(res.body.message, "valid _id");
      assert.equal(res.status, 200);
    });
  });
});
