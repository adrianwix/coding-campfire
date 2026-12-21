import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router';
import { apiJson } from '../../../backend/client';
import { ApiPage, Result, formInit, submitted } from '../../../backend/ui';

const SLUG = 'anonymous-message-board';
const DIR = 'src/projects/06-security-qa/anonymous-message-board';

interface Reply {
  _id: string;
  text: string;
  created_on: string;
}
interface Thread {
  _id: string;
  text: string;
  created_on: string;
  replycount?: number;
  replies: Reply[];
}

const threads = (board: string) => `/api/threads/${encodeURIComponent(board)}`;
const replies = (board: string) => `/api/replies/${encodeURIComponent(board)}`;

/** One of the original index page's API test forms. */
function ApiForm(props: {
  id: string;
  title: string;
  fields: [name: string, placeholder: string, textarea?: boolean][];
  onSubmit: (data: Record<string, string>) => void;
}) {
  return (
    <>
      <h4>{props.title}</h4>
      <form id={props.id} onSubmit={e => props.onSubmit(submitted(e))}>
        <input type="text" name="board" placeholder="board" required />
        {props.fields.map(([name, placeholder, textarea]) =>
          textarea ? (
            <textarea key={name} name={name} placeholder={placeholder} required />
          ) : (
            <input key={name} type="text" name={name} placeholder={placeholder} required />
          ),
        )}
        <input type="submit" value="Submit" />
      </form>
    </>
  );
}

function Index() {
  const [result, setResult] = useState<unknown>();
  const call = async (method: string, path: string, data: Record<string, string>) =>
    setResult((await apiJson(SLUG, path, formInit(method, data))).body);
  return (
    <ApiPage slug={SLUG} title="Anonymous Message Board" dir={DIR} data>
      <h3>User stories</h3>
      <ol>
        <li>I can <b>POST</b> a thread to a specific board by passing form data <code>text</code> and <code>delete_password</code> to <i>/api/threads/{'{board}'}</i>. Saved will be <code>_id</code>, <code>text</code>, <code>created_on</code>, <code>bumped_on</code>, <code>reported</code>, <code>delete_password</code> and <code>replies</code>.</li>
        <li>I can <b>POST</b> a reply to a thread by passing <code>text</code>, <code>delete_password</code> and <code>thread_id</code> to <i>/api/replies/{'{board}'}</i>; it also updates the thread's bumped_on date.</li>
        <li>I can <b>GET</b> an array of the 10 most recently bumped threads with only their 3 most recent replies from <i>/api/threads/{'{board}'}</i>. The <code>reported</code> and <code>delete_password</code> fields are not sent.</li>
        <li>I can <b>GET</b> an entire thread with all its replies from <i>/api/replies/{'{board}'}?thread_id={'{thread_id}'}</i>.</li>
        <li>I can delete a thread (its text becomes '[deleted]') with a <b>DELETE</b> to <i>/api/threads/{'{board}'}</i> with <code>thread_id</code> and <code>delete_password</code>.</li>
        <li>I can delete a reply the same way with a <b>DELETE</b> to <i>/api/replies/{'{board}'}</i>.</li>
        <li>I can report a thread or a reply with a <b>PUT</b> request.</li>
      </ol>
      <h2><Link to="b/general">Go to the testing <i>/b/general/</i> board</Link></h2>
      <h2>API Tests</h2>
      <ApiForm id="newThread" title="New thread (POST /api/threads/:board)" fields={[['text', 'Thread text...', true], ['delete_password', 'password to delete']]} onSubmit={d => void call('POST', threads(d.board), d)} />
      <ApiForm id="reportThread" title="Report thread (PUT /api/threads/:board)" fields={[['report_id', 'id to report']]} onSubmit={d => void call('PUT', threads(d.board), d)} />
      <ApiForm id="deleteThread" title="Delete thread (DELETE /api/threads/:board)" fields={[['thread_id', 'id to delete'], ['delete_password', 'password']]} onSubmit={d => void call('DELETE', threads(d.board), d)} />
      <ApiForm id="newReply" title="New reply (POST /api/replies/:board)" fields={[['thread_id', 'thread id'], ['text', 'Reply text...', true], ['delete_password', 'password to delete']]} onSubmit={d => void call('POST', replies(d.board), d)} />
      <ApiForm id="reportReply" title="Report reply (PUT /api/replies/:board)" fields={[['thread_id', 'thread id'], ['reply_id', 'id to report']]} onSubmit={d => void call('PUT', replies(d.board), d)} />
      <ApiForm id="deleteReply" title="Delete reply (DELETE /api/replies/:board)" fields={[['thread_id', 'thread id'], ['reply_id', 'id to delete'], ['delete_password', 'password']]} onSubmit={d => void call('DELETE', replies(d.board), d)} />
      <Result id="jsonResult" value={result} />
    </ApiPage>
  );
}

function ThreadCard({ thread, board, full, reload }: { thread: Thread; board: string; full?: boolean; reload: () => Promise<void> }) {
  const [message, setMessage] = useState('');
  const act = async (method: string, path: string, data: Record<string, string>) => {
    const res = await apiJson(SLUG, path, formInit(method, data));
    setMessage(typeof res.body === 'string' ? res.body : res.ok ? 'success' : JSON.stringify(res.body));
    await reload();
  };
  const hidden = Math.max(0, (thread.replycount ?? 0) - 3);
  return (
    <div className="card thread">
      <p className="id">id: {thread._id} ({thread.created_on})</p>
      <h3>{thread.text}</h3>
      <div className="api-row">
        <button type="button" onClick={() => void act('PUT', threads(board), { report_id: thread._id })}>Report</button>
        <form className="inline" onSubmit={e => void act('DELETE', threads(board), { thread_id: thread._id, ...submitted(e) })}>
          <input type="text" name="delete_password" placeholder="password" required />
          <input type="submit" value="Delete" />
        </form>
      </div>
      {!full && (
        <h5>
          {thread.replycount} replies total ({hidden} hidden) - <Link to={`${thread._id}`}>See the full thread here</Link>.
        </h5>
      )}
      {thread.replies.map(reply => (
        <div className="card reply" key={reply._id}>
          <p className="id">id: {reply._id} ({reply.created_on})</p>
          <p>{reply.text}</p>
          <div className="api-row">
            <button type="button" onClick={() => void act('PUT', replies(board), { thread_id: thread._id, reply_id: reply._id })}>Report</button>
            <form className="inline" onSubmit={e => void act('DELETE', replies(board), { thread_id: thread._id, reply_id: reply._id, ...submitted(e) })}>
              <input type="text" name="delete_password" placeholder="password" required />
              <input type="submit" value="Delete" />
            </form>
          </div>
        </div>
      ))}
      <form className="inline newReply" onSubmit={e => { const d = submitted(e); const f = e.currentTarget; void act('POST', replies(board), { thread_id: thread._id, ...d }).then(() => f.reset()); }}>
        <textarea name="text" placeholder="Quick reply..." required />
        <input type="text" name="delete_password" placeholder="password to delete" required />
        <input type="submit" value="Submit" />
      </form>
      {message && <p role="status">{message}</p>}
    </div>
  );
}

function Board() {
  const { board = '' } = useParams();
  const navigate = useNavigate();
  const [list, setList] = useState<Thread[] | null>(null);
  const load = useCallback(async () => {
    const res = await apiJson<Thread[]>(SLUG, threads(board));
    setList(res.ok ? res.body : []);
  }, [board]);
  useEffect(() => void load(), [load]);
  return (
    <ApiPage slug={SLUG} title={`Welcome to /b/${board}/`} dir={DIR} data>
      <p><Link to="/anonymous-message-board">← Anonymous Message Board</Link></p>
      <h3>Submit a new thread:</h3>
      <form id="newThread" onSubmit={async e => { const d = submitted(e); const f = e.currentTarget; await apiJson(SLUG, threads(board), formInit('POST', d)); f.reset(); navigate(`/anonymous-message-board/b/${encodeURIComponent(board)}`); await load(); }}>
        <textarea rows={4} name="text" placeholder="Thread text..." required />
        <input type="text" name="delete_password" placeholder="password to delete" required />
        <input type="submit" value="Submit" />
      </form>
      <div id="boardDisplay">
        {list === null && <p>Loading…</p>}
        {list?.length === 0 && <p>No threads on this board yet.</p>}
        {list?.map(t => <ThreadCard key={t._id} thread={t} board={board} reload={load} />)}
      </div>
    </ApiPage>
  );
}

function FullThread() {
  const { board = '', thread: id = '' } = useParams();
  const [thread, setThread] = useState<Thread | null | undefined>();
  const load = useCallback(async () => {
    const res = await apiJson<Thread | null>(SLUG, `${replies(board)}?thread_id=${encodeURIComponent(id)}`);
    setThread(res.ok ? res.body : null);
  }, [board, id]);
  useEffect(() => void load(), [load]);
  return (
    <ApiPage slug={SLUG} title={`/b/${board}/${id}`} dir={DIR} data>
      <p><Link to={`/anonymous-message-board/b/${board}`}>← Back to /b/{board}/</Link></p>
      {thread === undefined && <p>Loading…</p>}
      {thread === null && <p>Thread not found.</p>}
      {thread && <ThreadCard thread={thread} board={board} full reload={load} />}
    </ApiPage>
  );
}

export default function AnonymousMessageBoard() {
  return (
    <Routes>
      <Route index element={<Index />} />
      <Route path="b/:board" element={<Board />} />
      <Route path="b/:board/:thread" element={<FullThread />} />
    </Routes>
  );
}
