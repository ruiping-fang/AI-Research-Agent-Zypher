# Research Agent

An AI-powered web research tool that automatically searches the web, analyzes content, and delivers structured insights.

## Quick Start

### Prerequisites

- Deno installed ([deno.com](https://deno.com/))
- OpenAI API key
- Tavily API key

### Setup

```bash
# Set environment variables
export OPENAI_API_KEY="sk-your-key-here"
export TAVILY_API_KEY="tvly-your-key-here"

# Start server
cd ~/Documents/coreSpeed_ta
deno run -A server.ts

# Open browser
# http://localhost:3000
```

## How to Use

1. Type your question in the search box
2. Click "Search" or press Enter
3. Wait for results (2-5 seconds)
4. Read the AI-generated markdown response
5. Click source links to verify information

## Example Queries

- "What are the latest AI breakthroughs in 2025?"
- "Recent developments in quantum computing"
- "How is artificial intelligence used in healthcare?"

## Features

✅ Real-time web search  
✅ AI-powered analysis  
✅ Markdown formatted responses  
✅ Source links for verification  
✅ Clean, responsive UI  
✅ No external dependencies

## Troubleshooting

| Problem           | Solution                                   |
| ----------------- | ------------------------------------------ |
| "HTTP error"      | Check server is running & API keys are set |
| "No results"      | Try a different search term                |
| "Page won't load" | Refresh browser (Cmd+R or Ctrl+R)          |

## Get API Keys

- **OpenAI:** https://platform.openai.com/api-keys
- **Tavily:** https://tavily.com/

## Documentation

- **Technical Details:** See [DESIGN_DOC.md](./DESIGN_DOC.md)
- **Architecture:** See [DESIGN_DOC.md#architecture](./DESIGN_DOC.md#architecture)
- **API Reference:** See [DESIGN_DOC.md#api-endpoint](./DESIGN_DOC.md#api-endpoint)

## Future Work

### v1.1 - Source Links ⭐

- [ ] Display clickable source links below results
- [ ] One-click verification of information

### v1.2 - Enhancements

- [ ] Search history & persistence
- [ ] Multi-topic research
- [ ] Custom search depth control
- [ ] Response caching

### v2.0 - Advanced

- [ ] PDF export
- [ ] User authentication
- [ ] Dark mode UI
- [ ] Citation formatting
- [ ] Follow-up questions

---

**Status:** ✅ MVP Complete

**For developers:** See [DESIGN_DOC.md](./DESIGN_DOC.md)
