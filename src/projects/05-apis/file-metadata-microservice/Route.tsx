import { useRef, useState } from 'react';
import { apiJson } from '../../../backend/client';
import { ApiPage } from '../../../backend/ui';

const SLUG = 'file-metadata-microservice';

export default function FileMetadata() {
  const [output, setOutput] = useState('');
  const input = useRef<HTMLInputElement>(null);
  return (
    <ApiPage
      slug={SLUG}
      title="File Metadata Microservice"
      dir="src/projects/05-apis/file-metadata-microservice"
      notice="The file is read by your browser and never leaves it: only its name, type and size are returned."
    >
      <h3>User stories</h3>
      <ol>
        <li>I can submit a form object that includes a file upload.</li>
        <li>The form file input field has the "name" attribute set to "upfile". We rely on this in testing.</li>
        <li>When I submit something, I will receive the file name, type and size in bytes within the JSON response.</li>
      </ol>
      <h3>Usage</h3>
      <p>Please upload a file ...</p>
      <h4 id="output">{output}</h4>
      <form
        encType="multipart/form-data"
        id="upload-form"
        onSubmit={async e => {
          e.preventDefault();
          const res = await apiJson(SLUG, '/api/fileanalyse', { method: 'POST', body: new FormData(e.currentTarget) });
          setOutput(JSON.stringify(res.body));
        }}
      >
        <input id="inputfield" type="file" name="upfile" ref={input} />
        <input id="button" type="submit" value="Upload" />
      </form>
    </ApiPage>
  );
}
