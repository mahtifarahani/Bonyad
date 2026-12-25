# Security policy

## Supported versions

Fixes go into the newest released version of the four `@bonyad/*` packages. Older versions do not get their own fixes: update to the newest one.

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's private report form: **[Report a vulnerability](https://github.com/mahtifarahani/bonyad/security/advisories/new)**.

Include the package and its version, what an attacker can do, and the smallest example that shows it.

You will hear back in the report itself. Once a fix is released, the report is published with credit to you, unless you ask otherwise.

## What is in scope

- The code of `@bonyad/ui`, `@bonyad/ravand`, `@bonyad/ui-mcp` and `@bonyad/ravand-mcp`.
- The hosted HTTP mode of the MCP servers.

`useCan`, `guard` and the `permission` of a route only decide what a panel **shows**. They are not access control: the server must check every request itself.
