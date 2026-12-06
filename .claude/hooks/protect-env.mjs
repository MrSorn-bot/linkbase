// PreToolUse hook: block file-editing tools from touching .env or .env.local.
// Reads the tool call as JSON on stdin; exits 0 to allow, 2 to block.
import { basename } from 'node:path';

const PROTECTED = new Set(['.env', '.env.local']);

let raw = '';
for await (const chunk of process.stdin) raw += chunk;

const input = JSON.parse(raw);
const target = input.tool_input?.file_path ?? input.tool_input?.notebook_path ?? '';

if (PROTECTED.has(basename(target))) {
  process.stderr.write(`${basename(target)} is protected. Ask the user before editing it.\n`);
  // Exit 2 makes Claude Code cancel the tool call and send the stderr text to Claude.
  process.exit(2);
}

process.exit(0);
