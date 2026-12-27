# retvrn-ai-dynamix

A Next.js journal application with Supabase authentication, profile data,
journal history, optional OpenAI/Hugging Face text analysis, and browser-based
voice recording.

## Features

- Email/password authentication with Supabase
- Profile setup and profile updates
- Free-writing and guided text journal entries
- Journal history
- Sentiment and emotion analysis through OpenAI and Hugging Face
- Browser speech-recognition captions
- Server-side OpenAI audio transcription
- Emotional overview and journal streak calculations
- Light and dark themes

## Technology Stack

- Next.js
- React
- TypeScript
- Supabase
- OpenAI
- Hugging Face
- Tailwind CSS
- Radix UI
- Recharts

## Prerequisites

- Node.js 20 or newer
- pnpm 9
- A Supabase project
- An OpenAI API key for transcription and optional text analysis
- A Hugging Face API key for optional emotion analysis

## Local Setup

```bash
git clone https://github.com/rishikanthww/retvrn-ai-dynamix.git
cd retvrn-ai-dynamix
pnpm install
cp .env.example .env.local
pnpm dev
```

Fill in `.env.local` using values from your own Supabase and AI service accounts.
Never commit `.env.local` or service-role credentials.

Apply `supabase/schema.sql` to your Supabase database before using the application.
Then open `http://localhost:3000`.

## Environment Variables

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Browser-safe Supabase anonymous key |
| `OPENAI_API_KEY` | For transcription/analysis | OpenAI API authentication |
| `HUGGING_FACE_API_KEY` | For Hugging Face analysis | Hugging Face API authentication |
| `NEXT_PUBLIC_SITE_URL` | Optional locally | Public application URL used for server-to-server analysis calls |

## API Routes

- `POST /api/analyze`
  - Accepts JSON with `content` and `userId`.
  - Uses configured AI providers or structured fallback analysis.
- `POST /api/transcribe`
  - Accepts multipart form data containing an `audio` file.
  - Returns a transcription through OpenAI Whisper.
  - Returns `503` when the API key is missing and `502` when transcription fails.

## Project Structure

```text
app/
  actions/       Supabase server actions
  api/           Analyze and transcription routes
components/      Authentication, journal, voice, profile, and dashboard UI
lib/             Supabase and AI service clients
public/          Static assets
supabase/        Database schema
```

## Verification

```bash
pnpm lint
pnpm build
```

The repository does not currently include an automated test suite.

## Limitations

- Emotional analysis quality depends on configured third-party AI services.
- Browser speech recognition availability depends on the browser and locale.
- Fallback analysis is not a clinical or diagnostic assessment.
- Database setup and third-party credentials must be supplied by the deployer.

## Author

Uday Rishi Kanth
