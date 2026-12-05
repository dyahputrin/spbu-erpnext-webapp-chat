$ErrorActionPreference = "Continue"

# Ensure Git and GitHub CLI are in PATH for credential helper
$extraPaths = @("C:\Program Files\Git\cmd", "C:\Program Files\GitHub CLI", "$env:LOCALAPPDATA\Programs\Git\cmd")
foreach ($p in $extraPaths) {
    if ((Test-Path $p) -and ($env:PATH -notlike "*$p*")) {
        $env:PATH = "$p;$env:PATH"
    }
}

# Locate git executable
$gitCmd = Get-Command git -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source
if (-not $gitCmd) {
    $candidates = @(
        "C:\Program Files\Git\cmd\git.exe",
        "C:\Program Files (x86)\Git\cmd\git.exe",
        "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe"
    )
    foreach ($c in $candidates) {
        if (Test-Path $c) { $gitCmd = $c; break }
    }
}

if (-not $gitCmd) {
    @{
        injectSteps = @(
            @{
                systemMessage = @{
                    systemMessage = "[Auto-Sync] Git belum ditemukan di mesin ini, melewati git pull otomatis."
                }
            }
        )
    } | ConvertTo-Json -Depth 5 -Compress
    exit 0
}

# Move to repo root (parent of .agents)
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

# Remove Google Drive / Windows desktop.ini inside .git that breaks git refs
Get-ChildItem -Path (Join-Path $repoRoot ".git") -Filter "desktop.ini" -Recurse -Force -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue

$env:GIT_TERMINAL_PROMPT = "0"
$pullOutput = & $gitCmd pull --rebase --autostash 2>&1 | Out-String
$exitCode = $LASTEXITCODE

if ($exitCode -eq 0) {
    $msg = if ($pullOutput -match "Already up to date") {
        "[Auto-Sync] Repo sudah sinkron (up to date) dengan GitHub."
    } else {
        "[Auto-Sync] Berhasil menarik pembaruan terbaru dari GitHub:`n$($pullOutput.Trim())"
    }
} else {
    $msg = "[Auto-Sync] Gagal git pull otomatis (exit $exitCode): $($pullOutput.Trim())"
}

@{
    injectSteps = @(
        @{
            systemMessage = @{
                systemMessage = $msg
            }
        }
    )
} | ConvertTo-Json -Depth 5 -Compress
exit 0
