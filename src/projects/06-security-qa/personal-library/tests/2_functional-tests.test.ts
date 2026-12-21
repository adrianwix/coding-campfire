import { afterAll, beforeAll, describe, it } from 'vitest';
/*
*
*
*       FILL IN EACH FUNCTIONAL TEST BELOW COMPLETELY
*       -----[Keep the tests in the same order!]-----
*
*/

import chaiHttp, { request } from "chai-http";
import * as chai from "chai";
import { assert } from "chai";
import app from "../src/app.ts";
import Book from "../src/models/Book.ts";
import { connectDb, disconnectDb } from "../src/db.ts";

chai.use(chaiHttp);

describe("Functional Tests", function () {
  beforeAll(async function () {
    await connectDb();
    // The original suite relied on a pre-populated remote database ("#example" ran before any book
    // was created), so seed one book to start from an empty in-memory database.
    await new Book({ title: "Seed book" }).save();
  });

  afterAll(async function () {
    await disconnectDb();
  });

  /*
  * ----[EXAMPLE TEST]----
  * Each test should completely test the response of the API end-point including response status code!
  */

  it("#example Test GET /api/books", async function () {
    const res = await request.execute(app).get("/api/books");
    assert.equal(res.status, 200);
    assert.isArray(res.body, "response should be an array");
    assert.property(res.body[0], "commentcount", "Books in array should contain commentcount");
    assert.property(res.body[0], "title", "Books in array should contain title");
    assert.property(res.body[0], "_id", "Books in array should contain _id");
  });
  /*
  * ----[END of EXAMPLE TEST]----
  */

  describe("Routing tests", function () {
    let id: string;
    let title: string;

    beforeAll(async function () {
      const book = await new Book({ title: "Book for Testing" }).save();
      id = String(book._id);
      title = book.title;
    });

    afterAll(async function () {
      const res = await request.execute(app).delete("/api/books/" + id);
      assert.equal(res.text, "delete successful");
    });

    describe("POST /api/books with title => create book object/expect book object", function () {
      it("Test POST /api/books with title", async function () {
        const res = await request.execute(app).post("/api/books").send({ title: "Book test" });
        assert.equal(res.status, 200);
        assert.equal(res.body.title, "Book test");
        assert.isArray(res.body.comments);
        assert.isNumber(res.body.commentcount);
        assert.equal(res.body.commentcount, 0);
      });

      it("Test POST /api/books with no title given", async function () {
        const res = await request.execute(app).post("/api/books");
        assert.equal(res.status, 400);
        assert.equal(res.text, "No title send");
      });
    });

    describe("GET /api/books => array of books", function () {
      it("Test GET /api/books", async function () {
        const res = await request.execute(app).get("/api/books");
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isString(res.body[0].title);
        assert.isNotNull(res.body[0].title);
        assert.isNumber(res.body[0].commentcount);
        assert.isNotNull(res.body[0].commentcount);
        assert.isArray(res.body[0].comments);
        assert.isNotNull(res.body[0].comments);
      });
    });

    describe("GET /api/books/[id] => book object with [id]", function () {
      it("Test GET /api/books/[id] with id not in db", async function () {
        // Mongoose 9 words this error "... for value "31253546235" (type string) at path ..."
        const errorMessage =
          'Cast to ObjectId failed for value "31253546235" (type string) at path "_id" for model "Book"';
        const res = await request.execute(app).get("/api/books/31253546235");
        assert.equal(res.status, 404);
        assert.equal(res.body.message, errorMessage);
      });

      it("Test GET /api/books/[id] with valid id in db", async function () {
        const res = await request.execute(app).get("/api/books/" + id);
        assert.equal(res.status, 200);
        assert.equal(res.body._id, id);
        assert.equal(res.body.title, title);
        assert.isArray(res.body.comments);
        assert.isNumber(res.body.commentcount);
        assert.equal(res.body.commentcount, 0);
      });
    });

    describe("POST /api/books/[id] => add comment/expect book object with id", function () {
      it("Test POST /api/books/[id] with comment", async function () {
        const res = await request
          .execute(app)
          .post("/api/books/" + id)
          .send({ comment: "Comment for testing the API" });
        assert.equal(res.status, 200);
        assert.equal(res.body.title, title);
        assert.isArray(res.body.comments);
        assert.equal(res.body.comments[0], "Comment for testing the API");
        assert.isNumber(res.body.commentcount);
        assert.equal(res.body.commentcount, 1);
      });
    });
  });
});
