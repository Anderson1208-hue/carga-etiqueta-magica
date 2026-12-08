# Docile SFTP
- Authenticate with the shared approved-operator guard before accessing saved SFTP credentials, because privileged clients bypass RLS.
- Keep this endpoint diagnostic-only while connectivity is unverified; never upload, list remote names, expose credentials/raw SSH errors, or schedule sends from a connection test.
- Bound network checks with an independent timeout and close sockets on every outcome, because socket-level timeout support can differ in the deployed runtime.
- Do not enable production transfers until Docile confirms JPG-to-invoice naming and non-delivery occurrence codes; the provided file evidences only delivery code 01.