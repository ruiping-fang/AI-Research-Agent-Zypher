# Research Agent - Design Document

**For users:** See [README.md](./README.md)

## Overview

An AI-powered web research agent that automatically searches the web, analyzes content, and delivers structured insights.

**Reference:** [Zypher Basic Research Agent](https://zypher.corespeed.io/docs/examples/basic-research-agent#building-a-research-agent)

## Architecture

### System Components

```
┌─────────────────┐
│   Frontend      │ (index.html)
│  - UI Manager   │ Input, display results
│  - API Client   │ HTTP requests
└────────┬────────┘
         │ HTTP POST /api/research
         ↓
┌────────────────────────────────────┐
│   Backend (Deno)                   │
│  ┌─────────────────────────────┐   │
│  │ server.ts                   │   │
│  │ - HTTP routing              │   │
│  │ - CORS handling             │   │
│  │ - Static file serving       │   │
│  └────────┬────────────────────┘   │
│           │                        │
│  ┌────────▼────────────────────┐   │
│  │ main.ts                     │   │
│  │ - Research orchestration    │   │
│  │ - Tavily API integration    │   │
│  │ - OpenAI integration        │   │
│  │ - Agent creation            │   │
│  └────────┬────────────────────┘   │
└────────┬─┴────────────────────────┬┘
         │                          │
         ↓                          ↓
    Tavily API              OpenAI API
  (Web Search)         (GPT-4o-mini)
```

## Data Flow

```
User Input (Question)
    ↓
[POST] /api/research
    ↓
Tavily Search API
    ├─ Query: user question
    ├─ Extract: top 5 results
    └─ Return: title, url, content
    ↓
OpenAI GPT-4o-mini
    ├─ Input: search results + question
    ├─ Process: analysis & summarization
    └─ Return: Markdown response
    ↓
Tavily Results Extraction
    ├─ Extract: source URLs
    └─ Return: sources array
    ↓
HTTP Response
    ├─ response: (Markdown string)
    ├─ sources: (URL array)
    └─ error: (null or error message)
    ↓
Frontend Rendering
    ├─ Parse Markdown
    ├─ Display summary
    └─ Show clickable source links
```

## File Structure

```
coreSpeed_ta/
├── index.html           # Frontend (UI + JavaScript)
│   ├── ResearchAPI class
│   ├── UIManager class
│   └── Inline CSS & JS
├── main.ts              # Research logic
│   ├── getRequiredEnv()
│   ├── tavilySearch()
│   ├── createAgent()
│   └── runTask()
├── server.ts            # HTTP server
│   ├── HTTP routing
│   ├── /api/research endpoint
│   ├── Error handling
│   └── CORS headers
├── README.md            # User guide
├── DESIGN_DOC.md        # This file
└── deno.json            # Deno config (optional)
```

## Technologies

| Layer     | Technology                         | Purpose                     |
| --------- | ---------------------------------- | --------------------------- |
| Frontend  | HTML/CSS                           | UI structure & styling      |
| Frontend  | Vanilla JavaScript (no frameworks) | UI logic, API calls         |
| Frontend  | marked.js                          | Markdown rendering          |
| Backend   | Deno                               | TypeScript runtime          |
| Backend   | TypeScript                         | Type-safe development       |
| APIs      | Tavily Search API                  | Real-time web search        |
| APIs      | OpenAI API (GPT-4o-mini)           | AI analysis & summarization |
| Framework | Zypher (@corespeed/zypher)         | Agent orchestration         |

## Classes & Components

### Frontend Classes

#### `ResearchAPI`

```javascript
class ResearchAPI {
  // Methods
  async search(prompt: string)
    // Sends POST to /api/research
    // Returns: {response, sources, error}
}
```

#### `UIManager`

```javascript
class UIManager {
  // Constructor
  constructor(ids: UIElements)

  // Methods
  showLoading()           // Display loading spinner
  hideLoading()          // Hide loading spinner
  showResponse(html, isError)  // Display AI response
  getPrompt()            // Get user input
  clearPrompt()          // Clear input field
}
```

### Backend Functions

#### `getRequiredEnv(name: string): string`

```typescript
// Validates required environment variables
// Throws error if missing
// Returns: environment variable value
```

#### `tavilySearch(query: string): Promise<SearchResults>`

```typescript
// Calls Tavily API with search query
// Parameters:
//   - query: search question
// Returns:
//   - results: array of {title, url, content}
//   - error: error message if any
```

#### `createAgent(): Promise<Agent>`

```typescript
// Initializes Zypher agent with OpenAI
// Sets up model: GPT-4o-mini
// Returns: Agent instance ready for research tasks
```

#### `runTask(agent: Agent, prompt: string): Promise<ResearchResult>`

```typescript
// Executes research task
// Steps:
//   1. Search web with Tavily
//   2. Feed results to OpenAI
//   3. Extract sources from results
// Returns:
//   - response: Markdown string
//   - sources: URL array
```

## API Endpoint

### POST `/api/research`

**Request:**

```json
{
  "prompt": "What are the latest AI breakthroughs in 2025?"
}
```

**Response (Success):**

```json
{
  "response": "# AI Breakthroughs in 2025\n\n## Key Developments\n\n1. **Model X**\n   - Details about model...\n\n2. **Framework Y**\n   - Details about framework...\n\n## Impact\n\nThese breakthroughs...",
  "sources": [
    {
      "url": "https://example.com/article1",
      "title": "Latest AI Breakthrough"
    },
    {
      "url": "https://example.com/article2",
      "title": "New AI Framework"
    }
  ],
  "error": null
}
```

**Response (Error):**

```json
{
  "response": null,
  "sources": [],
  "error": "Failed to fetch search results"
}
```

**HTTP Status Codes:**

- `200 OK` - Research completed successfully
- `400 Bad Request` - Invalid prompt (empty)
- `500 Internal Server Error` - Server or API error

## Dependencies

### Runtime Dependencies

```json
{
  "deno": "latest",
  "@corespeed/zypher": "latest",
  "openai": "latest"
}
```

### Frontend Dependencies

```
- marked.js (CDN): https://cdn.jsdelivr.net/npm/marked/marked.min.js
  (for Markdown rendering)
```

### No Framework Dependencies

- ❌ React, Vue, Angular
- ❌ Bundle tools (webpack, vite)
- ❌ Package managers (npm, yarn)

## Error Handling

### Frontend Error Handling

```javascript
try {
  const data = await api.search(prompt);

  if (data.error) {
    ui.showResponse(`<p>❌ Error: ${data.error}</p>`, true);
  } else {
    ui.showResponse(marked.parse(data.response), false);
    displaySources(data.sources);
  }
} catch (error) {
  ui.showResponse(`<p>❌ Error: ${error.message}</p>`, true);
} finally {
  ui.hideLoading();
}
```

### Backend Error Handling

| Error Type            | Handling             | User Message               |
| --------------------- | -------------------- | -------------------------- |
| Missing API key       | Throw early error    | "API configuration error"  |
| Empty prompt          | Return 400           | "Please enter a question"  |
| Tavily API failure    | Catch & retry        | "Search failed, try again" |
| OpenAI API failure    | Catch & return error | "Analysis failed"          |
| Network timeout       | Catch with timeout   | "Request timeout"          |
| Invalid JSON response | Parse error handling | "Invalid response format"  |

### Error Recovery

- Exponential backoff for retries
- Graceful fallbacks
- User-friendly error messages
- Detailed console logging

---

## Deployment

### Local Development

```bash
export OPENAI_API_KEY="sk-..."
export TAVILY_API_KEY="tvly-..."
deno run -A server.ts
```

### Production (Future)

- Deploy to Deno Deploy
- Use environment secrets
- Enable rate limiting
- Add request logging
- Monitor API usage

---

**For users:** See [README.md](./README.md)

**Last Updated:** November 22, 2025
