# jev-langchain-examples

TypeScript examples of using [Jev](https://docs.typesafe.ai) with LangChain.

Jev is a System One decision model from TypeSafe AI. Instead of generating text, it answers typed questions (yes/no, choice, score) with probabilities your code can act on.

## Setup (GitHub Codespaces)

The dev container uses `mcr.microsoft.com/devcontainers/typescript-node:26-bookworm`,
so Node.js 26 is already installed.

1. Add a Codespaces secret named `TYPESAFE_API_KEY` & `OPENAI_API_KEY` and give this repository access
   to it. You can do this in your personal settings (**Settings > Codespaces**) or in
   the repository (**Settings > Secrets and variables > Codespaces**).
2. Open a codespace. The secret is available as an environment variable, so no
   `.env` file is needed.
3. Codespace has postCreateCommand to install all the dependencies.
   Run Install the dependencies if dependencies are added after launching the container:

   ```sh
   npm install
   ```

To check that the key is available, without printing it:

```sh
test -n "$TYPESAFE_API_KEY" && echo "Key is set" || echo "Key is missing"
```

```sh
test -n "$OPENAI_API_KEY" && echo "Key is set" || echo "Key is missing"
```

## Examples

| Example                                             | What it shows                                                                         | Run                         |
| --------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------- |
| [Claim triage](src/examples/01-claim-triage.ts)     | The same insurance claim triaged by an OpenAI model and by Jev, with latency for each | `npm run ex:claim-triage`   |
| [Model routing](src/examples/02-model-routing.ts)   | pick between fast and powerful model based on user query                              | `npm run ex:model-routing`  |
| [Tool guardrail](src/examples/03-tool-guardrail.ts) | blocks risky tool call                                                                | `npm run ex:tool-guardrail` |

## Checks

```bash
npm run check   # typecheck, lint and format check
npm run format  # fix formatting
```
