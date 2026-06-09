<#
PowerShell helper to set up Python, create a venv, install RAG deps, build FAISS embeddings,
and optionally start the RAG Flask server.

Usage (run from project root):
  Open PowerShell as Administrator (if installing Python) and run:
    .\scripts\setup_rag.ps1

Notes:
- This script uses `winget` to install Python if it's not already available.
- If you prefer to install Python manually, skip the winget step.
- Building embeddings downloads models and can take many minutes and >1GB disk.
#>

param(
    [switch]$NoPrompt
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Write-Info($m){ Write-Host "[INFO] $m" -ForegroundColor Cyan }
function Write-Ok($m){ Write-Host "[OK]  $m" -ForegroundColor Green }
function Write-Err($m){ Write-Host "[ERROR] $m" -ForegroundColor Red }

Write-Info "Checking for Python..."
$pythonCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $pythonCmd) {
    Write-Info "Python not found on PATH. Trying to install via winget..."
    $winget = Get-Command winget -ErrorAction SilentlyContinue
    if (-not $winget) {
        Write-Err "winget not available. Please install Python 3.10+ manually from https://python.org and ensure 'python' is on PATH. Exiting."
        exit 2
    }

    Write-Info "Installing Python via winget (requires elevated PowerShell)..."
    try {
        winget install --id Python.Python.3 -e --accept-package-agreements --accept-source-agreements
    } catch {
        Write-Err "winget install failed: $_.Exception.Message"
        Write-Err "Please install Python manually and re-run this script."
        exit 3
    }

    # Re-evaluate python availability
    $pythonCmd = Get-Command python -ErrorAction SilentlyContinue
    if (-not $pythonCmd) {
        Write-Err "Python still not found after installation. Close and reopen PowerShell or add Python to PATH, then re-run."
        exit 4
    }
}

# Show python version
try {
    $pyver = & python --version 2>&1
    Write-Ok "Found $pyver"
} catch {
    Write-Err "Failed to run python --version: $_"
    Write-Info "Attempting to install Python via winget as a fallback..."
    $winget = Get-Command winget -ErrorAction SilentlyContinue
    if (-not $winget) {
        Write-Err "winget not available. Please install Python 3.10+ manually from https://python.org and ensure 'python' is on PATH. Exiting."
        exit 5
    }
    try {
        winget install --id Python.Python.3 -e --accept-package-agreements --accept-source-agreements
    } catch {
        Write-Err "winget install failed: $_.Exception.Message"
        Write-Err "Please install Python manually and re-run this script."
        exit 5
    }
    # Re-evaluate python availability after winget
    $pythonCmd = Get-Command python -ErrorAction SilentlyContinue
    if (-not $pythonCmd) {
        Write-Err "Python still not available after winget install. Close and reopen PowerShell, then re-run. Exiting."
        exit 5
    }
    $pyver = & python --version 2>&1
    Write-Ok "Found $pyver"
}

# Create venv
$venvPath = ".venv_rag"
if (-not (Test-Path $venvPath)) {
    Write-Info "Creating virtual environment at $venvPath..."
    & python -m venv $venvPath
    Write-Ok "Virtual environment created"
} else {
    Write-Info "Virtual environment already exists at $venvPath"
}

# Activate venv
$activate = Join-Path $venvPath "Scripts\Activate.ps1"
if (-not (Test-Path $activate)) {
    Write-Err "Activation script not found at $activate"
    exit 6
}

Write-Info "Activating virtual environment..."
. $activate

# Upgrade pip and install requirements
Write-Info "Upgrading pip..."
python -m pip install --upgrade pip

$req = "rag/requirements.txt"
if (-not (Test-Path $req)) {
    Write-Err "Requirements file not found: $req"
    exit 7
}

Write-Info "Installing Python requirements from $req (may take several minutes)..."
python -m pip install -r $req
Write-Ok "Python requirements installed"

# Run embedding builder
$buildScript = "rag/build_embeddings.py"
if (-not (Test-Path $buildScript)) {
    Write-Err "Embedding build script not found: $buildScript"
    exit 8
}

Write-Info "Running embedding build (this may download models and take a long time)..."
try {
    python $buildScript
    Write-Ok "Embedding build completed"
} catch {
    Write-Err "Embedding build failed: $_.Exception.Message"
    exit 9
}

# Optionally start the RAG server (prompt unless -NoPrompt provided)
if (-not $NoPrompt) {
    $startServer = Read-Host "Start the Flask RAG server now? (y/N)"
} else {
    $startServer = 'N'
}
if ($startServer -match '^[Yy]') {
    $serverScript = "rag/server.py"
    if (-not (Test-Path $serverScript)) {
        Write-Err "RAG server script not found: $serverScript"
        exit 10
    }
    Write-Info "Starting RAG server (Ctrl+C to stop). Logs will appear in this console..."
    Write-Info "If you want the server in background, run: Start-Process -NoNewWindow -FilePath python -ArgumentList 'rag/server.py'"
    python $serverScript
}

Write-Ok "setup_rag.ps1 finished"
