import { del, get, json, post, text, type Backend } from '../../../../backend/types';
import type { ModelLike } from '../../../../backend/db/types';
import type { IBook } from './schema';

export function createBackend(Book: ModelLike<IBook>): Backend {
  return {
    routes: [
      //response will be array of book objects
      //json res format: [{"_id": bookid, "title": book_title, "commentcount": num_of_comments },...]
      get('/api/books', async () => json(await Book.find())),

      //response will contain new book object including atleast _id and title
      post('/api/books', async req => {
        const title = req.body?.title as string | undefined;
        if (!title) return text('No title send', 400);
        return json(await new Book({ title }).save());
      }),

      //if successful response will be 'complete delete successful'
      del('/api/books', async () => {
        await Book.deleteMany({});
        return text('complete delete successful');
      }),

      //json res format: {"_id": bookid, "title": book_title, "comments": [comment,comment,...]}
      get('/api/books/:id', async req => {
        try {
          return json(await Book.findOne({ _id: req.params.id }));
        } catch (err) {
          return json(err, 404);
        }
      }),

      post('/api/books/:id', async req => {
        const comment = req.body?.comment as string | undefined;
        if (!comment) return text('no comment send');
        //json res format same as .get
        const book = await Book.findOne({ _id: req.params.id });
        book!.commentcount += 1;
        book!.comments.unshift(comment);
        return json(await book!.save());
      }),

      //if successful response will be 'delete successful'
      del('/api/books/:id', async req => {
        await Book.deleteOne({ _id: req.params.id });
        return text('delete successful');
      }),
    ],
  };
}
