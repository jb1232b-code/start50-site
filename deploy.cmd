@echo off
REM ============================================================
REM  Start50 — one-command production deploy
REM  Uses this project's OWN isolated Vercel login (.vercelauth),
REM  so it never clashes with your other projects/chats.
REM  Just run:  deploy
REM ============================================================
cd /d "%~dp0"
vercel deploy --prod --yes --global-config .vercelauth %*
