@echo off
cd /d "C:\Users\mason\OneDrive\Documents\New project"
call ".tools\node-v24.14.0-win-x64\npm.cmd" run dev > ".next-dev.log" 2> ".next-dev.err.log"
