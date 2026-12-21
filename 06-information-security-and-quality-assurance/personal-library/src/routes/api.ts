import type { Express } from "express";
import Book from "../models/Book.ts";

export default function apiRoutes(app: Express): void {
  app
    .route("/api/books")
    .get(async (_req, res) => {
      //response will be array of book objects
      //json res format: [{"_id": bookid, "title": book_title, "commentcount": num_of_comments },...]
      try {
        const books = await Book.find();
        res.json(books);
      } catch (err) {
        console.log(err);
      }
    })

    .post(async (req, res) => {
      const title = req.body?.title as string | undefined;
      //response will contain new book object including atleast _id and title
      if (!title) {
        return res.status(400).send("No title send");
      }
      try {
        const book = await new Book({ title }).save();
        res.json(book);
      } catch (err) {
        console.log(err);
      }
    })

    .delete(async (_req, res) => {
      //if successful response will be 'complete delete successful'
      try {
        await Book.deleteMany({});
        res.send("complete delete successful");
      } catch (err) {
        console.log(err);
      }
    });

  app
    .route("/api/books/:id")
    .get(async (req, res) => {
      const _id = req.params.id;
      //json res format: {"_id": bookid, "title": book_title, "comments": [comment,comment,...]}
      try {
        const book = await Book.findOne({ _id });
        res.json(book);
      } catch (err) {
        res.status(404).json(err);
      }
    })

    .post(async (req, res) => {
      const _id = req.params.id;
      const comment = req.body?.comment as string | undefined;
      if (!comment) {
        return res.send("no comment send");
      }
      //json res format same as .get
      try {
        const book = await Book.findOne({ _id });
        book!.commentcount += 1;
        book!.comments.unshift(comment);
        res.json(await book!.save());
      } catch (err) {
        console.log(err);
      }
    })

    .delete(async (req, res) => {
      const _id = req.params.id;
      //if successful response will be 'delete successful'
      try {
        await Book.deleteOne({ _id });
        res.send("delete successful");
      } catch (err) {
        console.log(err);
      }
    });
}
