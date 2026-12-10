# Private 3D AI Engine API Contract

The Vercel app is a frontend and secure adapter. Run the actual 3D model on your own GPU server. The server URL is configured as `OWN_3D_AI_URL`; the optional bearer token is `OWN_3D_AI_KEY`.

All endpoints below are relative to the configured base URL. Return JSON unless the upload endpoint is returning an error.

## Authentication

Accept this header when a key is configured:

```
Authorization: Bearer <OWN_3D_AI_KEY>
```

## POST /v1/uploads

Multipart form-data field: `image` (PNG or JPEG, maximum 20 MB).

Success response:

```json
{ "fileToken": "your-server-side-upload-id" }
```

The token must let the engine retrieve the uploaded image later.

## POST /v1/generate

Text request:

```json
{ "mode": "text", "prompt": "A detailed wooden chair", "style": "realistic", "quality": "Standard" }
```

Single-image request:

```json
{ "mode": "image", "fileToken": "upload-token", "style": "realistic", "quality": "Standard" }
```

Success response:

```json
{ "taskId": "your-task-id" }
```

## POST /v1/multiview

```json
{
  "views": {
    "front": "front-upload-token",
    "left": "left-upload-token",
    "back": "back-upload-token",
    "right": "right-upload-token"
  },
  "style": "realistic",
  "quality": "Standard"
}
```

Two to four views are supported by the website. The front view is required. Success response:

```json
{ "taskId": "your-task-id" }
```

## GET /v1/tasks/:taskId

Return the task in this shape:

```json
{
  "task": {
    "status": "running",
    "progress": 45,
    "output": { "model_url": null },
    "error_message": null
  }
}
```

When complete, use `status: "success"` and set `output.model_url` to a browser-accessible GLB URL. During processing use a status such as `queued` or `running`. On failure use `failed` and provide `error_message`.

## Operational requirements

- Run inference on a GPU host suitable for the selected 3D model.
- Validate uploaded image contents, size and ownership on the engine server.
- Use durable or suitably long-lived object storage for generated GLB files.
- Add request authentication, per-user quotas, queue limits and abuse prevention before opening the service to the public.
- Do not expose private model weights, server tokens or internal storage credentials to browsers.
