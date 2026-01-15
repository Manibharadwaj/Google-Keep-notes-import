# Google Keep Import for warpSpeed

This module provides functionality to import Google Keep notes from a Google Takeout export into warpSpeed's Notes database.

## Overview

The implementation follows a clear separation of concerns as requested:

- `src/controllers/googleKeepImport.controller.ts` - Handles API requests and validation
- `src/services/googleKeepImport.service.ts` - Main business logic for import process
- `src/utils/unzip.util.ts` - Handles unzipping of Google Takeout files
- `src/utils/keepParser.util.ts` - Parses Google Keep JSON notes
- `src/routes/import.routes.ts` - Defines the import endpoint
- `src/prisma/client.ts` - Database client setup

## API Endpoint

`POST /api/import/google-keep`

Accepts a multipart form upload with a file field named `file`. The file should be a ZIP archive from Google Takeout containing Google Keep notes.

## Features

- Validates uploaded file is a ZIP archive
- Extracts Google Takeout export
- Finds and parses Google Keep notes in JSON format
- Converts Google Keep notes to warpSpeed Note format
- Imports notes into database with proper mapping:
  - `title` → `title`
  - `textContent` → `content`
  - `createdTimestampUsec` → `createdAt`
  - `isArchived` → `archived`
  - `isPinned` → `pinned`
- Proper error handling and reporting
- Skips malformed notes while continuing to process others

## Mapping

| Google Keep Field | warpSpeed Field |
|-------------------|-----------------|
| title | title |
| textContent | content |
| createdTimestampUsec | createdAt |
| isArchived | archived |
| isPinned | pinned |

## Usage

1. Upload a Google Takeout ZIP file to `/api/import/google-keep`
2. The service will unzip, parse, and import all valid notes
3. Response includes success status, imported count, and any errors encountered

## Error Handling

- Invalid file format
- Missing ZIP file
- No notes found in export
- Individual note import failures (continues processing remaining notes)
- Database errors

## Quick Start

```bash
npm install
npm run dev
```

Then send a POST request to `http://localhost:3001/api/import/google-keep` with your Google Takeout ZIP file.