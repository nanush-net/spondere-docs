# Spondere Docs

The Spondere source code lives at [github.com/nanush-net/spondere](https://github.com/nanush-net/spondere).

Source for the Spondere user manual, published at [spondere.net](https://spondere.net/).

Spondere is an open-source unified platform for building, using, and managing AI agents. This repository holds the manual: how to install Spondere, run it, and author graphs for it.

## Quick links

- [What is Spondere](https://spondere.net/getting-started/what-is-spondere)
- [Install Spondere](https://spondere.net/getting-started/install)
- [First run with Ollama](https://spondere.net/getting-started/first-run-with-ollama)
- [Connect a model](https://spondere.net/getting-started/connect-a-model)
- [Getting around the interface](https://spondere.net/using/interface-tour)
- [Set up a project](https://spondere.net/using/projects)
- [Authoring docs](https://spondere.net/authoring/) - file formats, node and type catalogs, graph rules
- [Configure MCP servers](https://spondere.net/using/configuring-mcp-servers)
- [How-to guides](https://spondere.net/how-to/) - add a node, add a graph type

## Building the site

The site is built with [VitePress](https://vitepress.dev/).

```bash
npm install
npm run docs:dev      # local dev server (loopback only)
npm run docs:build    # production build into .vitepress/dist
```

## Layout

- `getting-started/`, `using/`, `authoring/`, `how-to/` - the manual's sections
- `images/`, `public/` - static assets
- `.vitepress/` - config and theme

## Contributing

Issues and feedback are welcome in this repository. For the engine itself, see [nanush-net/spondere](https://github.com/nanush-net/spondere).
