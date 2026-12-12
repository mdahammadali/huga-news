# One HUGA NEWS run: lock, log, then scripts/hourly.py. Started by Task Scheduler:
#   "HUGA NEWS 6-hourly"  01:00, 07:00, 13:00, 19:00: one new story (fb chose 4 a day, 2026-12-12)
#   "HUGA NEWS resume"    every hour with -ResumeOnly: finishes a story that stopped half way (Claude limit, upload
#                         quota). Does nothing when no story is waiting, and never starts a new one.
param([switch]$ResumeOnly)
# To pause the loop, create the file studio\_work\PAUSE. To go on, remove it.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$work = Join-Path $root '_work'
New-Item -ItemType Directory -Force (Join-Path $work 'logs') | Out-Null
if (Test-Path (Join-Path $work 'PAUSE')) { exit 0 }
if ($ResumeOnly -and -not (Test-Path (Join-Path $work 'state.json'))) { exit 0 }
# The open file is the lock: Windows frees it even after a crash or a power cut, so it can never go stale.
try { $lock = [IO.File]::Open((Join-Path $work 'run.lock'), 'OpenOrCreate', 'ReadWrite', 'None') }
catch { Add-Content (Join-Path $work 'logs\skipped.log') "$(Get-Date -f s) the last run is still working"; exit 0 }
$log = Join-Path $work ("logs\{0}.log" -f (Get-Date -f 'yyyy-MM-dd_HHmm'))
try {
  $env:PYTHONUTF8 = '1'
  [Console]::OutputEncoding = [Text.Encoding]::UTF8
  $ErrorActionPreference = 'Continue'
  & python -u scripts\hourly.py *>&1 | ForEach-Object { "$_" } | Out-File $log -Encoding utf8
  "exit $LASTEXITCODE" | Out-File $log -Append -Encoding utf8
} finally { $lock.Close() }
