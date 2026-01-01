# BYOK Implementation Summary

This document summarizes the changes made to implement BYOK (Bring Your Own Keys) mode in the Idea Curator UI.

## Overview

The UI now requires users to provide their own API keys (Gemini and/or OpenRouter) to fetch available models and create sessions. No server-side API keys are used.

## Changes Made

### 1. API Client (`lib/api.ts`)

**Added:**
- `fetchModels(apiKeys)` - New function to call `POST /models` with user-provided API keys

**Removed:**
- `getModels()` - Old function that called `/health/models` (no longer exists)

### 2. Types (`lib/types.ts`)

**Updated:**
- `ModelInfo` interface - Removed `isPrimary` and `canReview` properties (no longer returned by backend)

### 3. useModels Hook (`components/hooks/useModels.ts`)

**Changed behavior:**
- No longer auto-fetches models on mount
- Requires `loadModels(apiKeys)` to be called manually with user API keys
- Returns `loadModels` function instead of `reload`
- Auto-selects first Gemini model (or first available model) as default

### 4. Main Page (`app/page.tsx`)

**New flow:**
1. User enters API keys first (shown at top)
2. When valid API keys are provided, automatically fetch models
3. Show loading spinner while fetching models
4. Show rest of form (model selection, idea input, etc.) only after models are loaded
5. Submit button only appears when models are available

**Key changes:**
- Added `useEffect` to auto-fetch models when API keys are provided
- Added `handleApiKeysChange` to reset models when keys change
- Reordered form fields to show API keys first
- Added conditional rendering for form sections based on models availability
- Added loading indicator while fetching models

### 5. Model Card (`components/home/ModelCard.tsx`)

**Removed:**
- "Recommended" badge that relied on `model.isPrimary` property

## User Flow

```
1. User opens app
   ↓
2. User enters API keys (Gemini and/or OpenRouter)
   ↓
3. Models are automatically fetched from backend
   ↓
4. Form reveals: model selection, idea input, mode, context
   ↓
5. User fills in details and selects models
   ↓
6. User clicks "Generate PRD"
   ↓
7. Session is created with API keys included
   ↓
8. User is redirected to session page
```

## API Endpoints Used

### `POST /models`
Fetches available models using user-provided API keys.

**Request:**
```json
{
  "geminiApiKey": "AIza...",
  "openRouterApiKey": "sk-or-..."
}
```

**Response:**
```json
{
  "models": [
    {
      "id": "gemini-2.0-flash",
      "displayName": "Gemini 2.0 Flash",
      "description": "...",
      "provider": "gemini",
      "inputTokenLimit": 1000000,
      "outputTokenLimit": 8192
    }
  ],
  "count": 1,
  "warnings": []
}
```

### `POST /sessions`
Creates a session with user-provided API keys.

**Request:**
```json
{
  "idea": "...",
  "mode": "structured",
  "models": ["gemini-2.0-flash"],
  "primaryModel": "gemini-2.0-flash",
  "context": {...},
  "apiKeys": {
    "geminiApiKey": "AIza...",
    "openRouterApiKey": "sk-or-..."
  }
}
```

## Security Features

- API keys are never logged or displayed in UI after entry
- Keys are stored in React state (memory only)
- Keys are transmitted over HTTPS to backend
- Backend stores keys in memory only for session lifetime
- Keys are automatically deleted when session expires
- User can see security guarantees in the API Key input component

## Testing Checklist

- [x] TypeScript compilation passes
- [ ] API keys can be entered in the form
- [ ] Models are fetched when keys are provided
- [ ] Loading spinner shows while fetching
- [ ] Form reveals after models are loaded
- [ ] Session creation includes API keys
- [ ] Error handling works for invalid keys
- [ ] Multiple providers (Gemini + OpenRouter) work
- [ ] Single provider works (only Gemini or only OpenRouter)
- [ ] End-to-end flow works: keys → models → session → generation

## Next Steps

1. Start both backend and frontend:
   ```bash
   # Backend
   cd /Users/ibm/Desktop/Code/pp/idea-curator
   npm start

   # Frontend
   cd /Users/ibm/Desktop/Code/pp/idea-curator-ui
   npm run dev
   ```

2. Test the complete flow with real API keys

3. Fix any issues that arise during testing

## Files Modified

**Backend:**
- `src/api/models.ts` (created)
- `src/api/index.ts`
- `src/index.ts`
- `.env.example`

**Frontend:**
- `lib/api.ts`
- `lib/types.ts`
- `components/hooks/useModels.ts`
- `components/home/ModelCard.tsx`
- `app/page.tsx`
