# Security policy

## Reporting a vulnerability

Please report security problems privately, not in a public issue. Use GitHub's **Report a vulnerability** button on the Security tab of this repository.

Include what you found, how to reproduce it, and which version is affected. You will get a reply as soon as possible, and a fix will be released before details are made public.

## Supported versions

Only the latest release receives fixes.

## Scope

Repro runs in the browser (and optionally in Node). It does not make network requests by itself, and its formula language does not use `eval`. The server that stores templates is yours, so check authentication and permissions there: see the Security section of the README.
