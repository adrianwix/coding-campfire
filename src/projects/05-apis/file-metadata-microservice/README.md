
# API Project: File Metadata Microservice for freeCodeCamp

###    User stories:
1. I can submit a form that includes a file upload.
2. The from file input field  has the "name" attribute set to "upfile". We rely on this in testing.
3. When I submit something, I will receive the file name and size in bytes within the JSON response

### Usage :
* Go to the main page, and upload a file using the provided form.

### Hint:
* To handle the file uploading you should use the [multer](https://www.npmjs.com/package/multer) npm package.

## Running locally

```
npm install
npm run dev -w file-metadata-microservice   # watch mode (or `npm start`)
npm test -w file-metadata-microservice
```

Optional env var: `PORT` (default 3055). Uploaded files are stored in `uploads/` (gitignored).
