# File Hash Calculator

File Hash Calculator is a web app for computing and comparing file hashes during digital forensics and other file-integrity checks. Run it on your own machine to keep file processing on that machine.

## Features

- Drag and drop a file or select it with the file picker.
- Calculate MD5, SHA-1, SHA-256, and SHA-512 in one pass. View the filename, size, and calculation timestamp.
- Copy individual digests and compare a computed digest with a known digest using the selected algorithm.
- Download a plain-text report containing file metadata and all four digests.

## Tech stack and architecture

The backend uses Python, Flask (declared as `flask>=3.0.0`), Jinja templates, and Python's standard-library `hashlib`. The frontend uses HTML, CSS, and vanilla JavaScript. Inter and JetBrains Mono are requested from Google Fonts.

| Component | Responsibility |
| --- | --- |
| [`app.py`](app.py) | Serves the page at `GET /`, hashes multipart file uploads in 8 KiB chunks at `POST /api/hash`, and generates downloadable reports at `POST /api/export`. It also exposes `POST /api/verify` for comparing two digest strings. |
| [`templates/index.html`](templates/index.html) and [`static/css/style.css`](static/css/style.css) | Define the page and its layout. |
| [`static/js/main.js`](static/js/main.js) | Handles file selection, upload, and results. The page compares digests in the browser and sends result metadata to Flask for report export. |

## Installation and local use

From the project root, create a virtual environment with Python 3. These commands are for Windows PowerShell.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m flask --app app run --host 127.0.0.1 --port 5000
```

On macOS or Linux, use `python3` to create the environment and `.venv/bin/python` for the remaining commands.

Open [http://127.0.0.1:5000](http://127.0.0.1:5000), select a file, and review the digests. To verify it, select an algorithm and paste the expected digest from a trusted source. Use **Export Report** to save the result.

### Configuration, database, and demo access

Local use requires no application environment variables, credentials, database, or migrations. The total request size limit is configured in [`app.py`](app.py) through Flask's `MAX_CONTENT_LENGTH`. The Flask command above and the direct `python app.py` entry point both bind to loopback and run with debug off by default.

The app has no authentication, user roles, or demo accounts. For a demo, run it on loopback and select a small, non-sensitive file. No account setup is required.

## Testing

This project does not include an automated test suite. To smoke-test the app locally:

1. Upload a small, non-sensitive file and confirm that all four digests and the file size appear.
2. Compare the displayed SHA-256 digest with the output of `Get-FileHash -Algorithm SHA256 .\sample.txt` in PowerShell, using the same file.
3. Paste the expected digest into **Verify Hash** with SHA-256 selected. Confirm that it matches, then change one character and confirm that the comparison fails.
4. Export the report and check that the downloaded text contains the filename, size, timestamp, and all four digests.

## Limitations

- The 500 MiB limit applies to the entire HTTP request, including multipart overhead. Select one file per request.
- The browser sends file contents to the Flask server for hashing. If Flask runs on another machine, the file travels to that machine. The application does not keep a file or report history.
- MD5 and SHA-1 are provided for legacy comparisons. Prefer SHA-256 or SHA-512 for new integrity checks, and obtain the expected digest from a trusted source.
- The development server is intended for local use. The app has no built-in access controls for a shared deployment.

## Developer

**Crafted by BakarCipher**

LinkedIn: [BakarCipher](https://www.linkedin.com/in/bakarcipher/)
