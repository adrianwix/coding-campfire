import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes, useParams } from 'react-router';
import { apiJson } from '../../../backend/client';
import { ApiPage, Result, formInit, submitted } from '../../../backend/ui';

const SLUG = 'issue-tracker';
const DIR = 'src/projects/06-security-qa/issue-tracker';

interface Issue {
  _id: string;
  issue_title: string;
  issue_text: string;
  created_by: string;
  assigned_to?: string;
  status_text?: string;
  open: boolean;
  created_on: string;
  updated_on: string;
}

const path = (project: string) => `/api/issues/${encodeURIComponent(project)}`;

function Index() {
  const [result, setResult] = useState<unknown>();
  const call = async (method: string, data: Record<string, string>) =>
    setResult((await apiJson(SLUG, path('apitest'), formInit(method, data))).body);
  return (
    <ApiPage slug={SLUG} title="Issue Tracker" dir={DIR} data>
      <h3>User stories</h3>
      <ol>
        <li>I can <b>POST</b> <code>/api/issues/{'{projectname}'}</code> with form data containing required <i>issue_title</i>, <i>issue_text</i>, <i>created_by</i>, and optional <i>assigned_to</i> and <i>status_text</i>.</li>
        <li>The object saved (and returned) includes those fields and also <i>created_on</i>, <i>updated_on</i>, <i>open</i> (true for open, false for closed) and <i>_id</i>.</li>
        <li>I can <b>PUT</b> <code>/api/issues/{'{projectname}'}</code> with an <i>_id</i> and any fields to update. Returned will be 'successfully updated' or 'could not update '+_id; <i>updated_on</i> is always updated. If no fields are sent: 'no updated field sent'.</li>
        <li>I can <b>DELETE</b> <code>/api/issues/{'{projectname}'}</code> with an <i>_id</i> to delete an issue. If no _id is sent: '_id error'.</li>
        <li>I can <b>GET</b> <code>/api/issues/{'{projectname}'}</code> for an array of all issues of that project, and filter with any fields in the query (<code>?open=false&amp;assigned_to=Joe</code>).</li>
      </ol>
      <h2><Link to="apitest">EXAMPLE: Go to the <i>apitest</i> project's issues</Link></h2>
      <h2>API Tests</h2>
      <h3>Submit issue on <i>apitest</i></h3>
      <form id="testForm" onSubmit={e => void call('POST', submitted(e))}>
        <input type="text" name="issue_title" placeholder="*Title" required />
        <textarea name="issue_text" placeholder="*Text" required />
        <input type="text" name="created_by" placeholder="*Created by" required />
        <input type="text" name="assigned_to" placeholder="(opt)Assigned to" />
        <input type="text" name="status_text" placeholder="(opt)Status text" />
        <button type="submit">Submit Issue</button>
      </form>
      <h3>Update issue on <i>apitest</i> (change any or all fields of the _id supplied)</h3>
      <form id="testForm2" onSubmit={e => void call('PUT', submitted(e))}>
        <input type="text" name="_id" placeholder="*_id" required />
        <input type="text" name="issue_title" placeholder="(opt)Title" />
        <textarea name="issue_text" placeholder="(opt)Text" />
        <input type="text" name="created_by" placeholder="(opt)Created by" />
        <input type="text" name="assigned_to" placeholder="(opt)Assigned to" />
        <input type="text" name="status_text" placeholder="(opt)Status text" />
        <label><input type="checkbox" name="open" value="false" /> Check to close issue</label>
        <button type="submit">Submit Issue</button>
      </form>
      <h3>Delete issue on <i>apitest</i></h3>
      <form id="testForm3" onSubmit={e => void call('DELETE', submitted(e))}>
        <input type="text" name="_id" placeholder="_id" required />
        <button type="submit">Delete Issue</button>
      </form>
      <Result value={result} />
    </ApiPage>
  );
}

function Project() {
  const { project = '' } = useParams();
  const [issues, setIssues] = useState<Issue[] | null>(null);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    const res = await apiJson<Issue[]>(SLUG, path(project));
    setIssues(res.ok ? res.body : []);
  }, [project]);
  useEffect(() => void load(), [load]);

  const send = async (method: string, data: Record<string, string>) => {
    const res = await apiJson(SLUG, path(project), formInit(method, data));
    setMessage(typeof res.body === 'string' ? res.body : JSON.stringify(res.body));
    await load();
  };

  return (
    <ApiPage slug={SLUG} title={`All issues for: ${project}`} dir={DIR} data>
      <p><Link to="/issue-tracker">← Issue Tracker</Link></p>
      <h3>Submit a new issue:</h3>
      <form id="newIssue" onSubmit={e => { const d = submitted(e); const f = e.currentTarget; void send('POST', d).then(() => f.reset()); }}>
        <input type="text" name="issue_title" placeholder="*Title" required />
        <textarea name="issue_text" placeholder="*Text" required />
        <input type="text" name="created_by" placeholder="*Created by" required />
        <input type="text" name="assigned_to" placeholder="(opt)Assigned to" />
        <input type="text" name="status_text" placeholder="(opt)Status text" />
        <button type="submit">Submit Issue</button>
      </form>
      {message && <p role="status" id="message">{message}</p>}
      <div id="issueDisplay">
        {issues === null && <p>Loading…</p>}
        {issues?.length === 0 && <p>No issues in this project yet.</p>}
        {issues?.map(issue => {
          const status = issue.open ? 'open' : 'closed';
          return (
            <div className={`card issue ${status}`} key={issue._id}>
              <p className="id">id: {issue._id}</p>
              <h3>{issue.issue_title} - ({status})</h3>
              <p>{issue.issue_text}</p>
              <p>{issue.status_text}</p>
              <p className="id"><b>Created by:</b> {issue.created_by} <b>Assigned to:</b> {issue.assigned_to}</p>
              <p className="id"><b>Created on:</b> {issue.created_on} <b>Last updated:</b> {issue.updated_on}</p>
              <div className="api-row">
                {issue.open && <button type="button" className="closeIssue" onClick={() => void send('PUT', { _id: issue._id, open: 'false' })}>close?</button>}
                <button type="button" className="deleteIssue" onClick={() => void send('DELETE', { _id: issue._id })}>delete?</button>
              </div>
            </div>
          );
        })}
      </div>
    </ApiPage>
  );
}

export default function IssueTracker() {
  return (
    <Routes>
      <Route index element={<Index />} />
      <Route path=":project" element={<Project />} />
    </Routes>
  );
}
