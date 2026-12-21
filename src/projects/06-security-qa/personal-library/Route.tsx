import { useCallback, useEffect, useState } from 'react';
import { apiJson } from '../../../backend/client';
import { ApiPage, formInit, submitted } from '../../../backend/ui';

const SLUG = 'personal-library';

interface Book {
  _id: string;
  title: string;
  commentcount: number;
}
interface BookDetail extends Book {
  comments: string[];
}

export default function PersonalLibrary() {
  const [books, setBooks] = useState<Book[]>([]);
  const [detail, setDetail] = useState<BookDetail | null>(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    const res = await apiJson<Book[]>(SLUG, '/api/books');
    setBooks(res.ok ? res.body : []);
  }, []);
  useEffect(() => void load(), [load]);

  const open = async (id: string) => {
    const res = await apiJson<BookDetail | null>(SLUG, `/api/books/${id}`);
    setDetail(res.ok ? res.body : null);
    setNotice(res.ok && res.body ? '' : 'no book exists');
  };

  return (
    <ApiPage slug={SLUG} title="Personal Library" dir="src/projects/06-security-qa/personal-library" data>
      <h3>User stories</h3>
      <ol>
        <li>I can <b>post</b> a <code>title</code> to /api/books to add a book; returned is the object with the <code>title</code> and a unique <code>_id</code>.</li>
        <li>I can <b>get</b> /api/books to retrieve an array of all books containing <code>title</code>, <code>_id</code> and <code>commentcount</code>.</li>
        <li>I can <b>get</b> /api/books/{'{_id}'} to retrieve a single book with an array of <code>comments</code>.</li>
        <li>I can <b>post</b> a <code>comment</code> to /api/books/{'{_id}'} to add a comment to a book.</li>
        <li>I can <b>delete</b> /api/books/{'{_id}'} to delete a book ('delete successful').</li>
        <li>I can send a <b>delete</b> request to /api/books to delete all books ('complete delete successful').</li>
      </ol>
      <h3>Front-End</h3>
      <form
        id="newBookForm"
        onSubmit={async e => {
          const data = submitted(e);
          const form = e.currentTarget;
          await apiJson(SLUG, '/api/books', formInit('POST', data));
          form.reset();
          await load();
        }}
      >
        <input type="text" id="bookTitleToAdd" name="title" placeholder="New Book Title" style={{ width: 295 }} />
        <button type="submit" id="newBook">Submit New Book!</button>
      </form>
      <div id="display">
        <ul className="listWrapper">
          {books.map(book => (
            <li key={book._id} className="bookItem">
              <button type="button" onClick={() => void open(book._id)}>
                {book.title} - {book.commentcount} comments
              </button>
            </li>
          ))}
        </ul>
        {books.length === 0 && <p>No books yet.</p>}
      </div>
      <div id="bookDetail" className="card">
        {detail ? (
          <>
            <p id="detailTitle"><b>{detail.title}</b> (id: {detail._id})</p>
            <ol id="detailComments">
              {detail.comments.map((c, i) => <li key={i}>{c}</li>)}
            </ol>
            <form
              id="newCommentForm"
              className="inline"
              onSubmit={async e => {
                const data = submitted(e);
                const form = e.currentTarget;
                const res = await apiJson<BookDetail>(SLUG, `/api/books/${detail._id}`, formInit('POST', data));
                form.reset();
                if (res.ok) setDetail(res.body);
                await load();
              }}
            >
              <input type="text" id="commentToAdd" name="comment" placeholder="New Comment" style={{ width: 300 }} />
              <button type="submit" className="addComment">Add Comment</button>
              <button
                type="button"
                className="deleteBook"
                onClick={async () => {
                  const res = await apiJson<string>(SLUG, `/api/books/${detail._id}`, { method: 'DELETE' });
                  setDetail(null);
                  setNotice(String(res.body));
                  await load();
                }}
              >
                Delete Book
              </button>
            </form>
          </>
        ) : (
          <p id="detailTitle">{notice || "Select a book to see it's details and comments"}</p>
        )}
      </div>
      <button
        type="button"
        id="deleteAllBooks"
        onClick={async () => {
          await apiJson(SLUG, '/api/books', { method: 'DELETE' });
          setDetail(null);
          await load();
        }}
      >
        Delete all books...
      </button>
    </ApiPage>
  );
}
