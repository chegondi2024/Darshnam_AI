Param(
    [string]$Url = 'http://localhost:5000/api/ai/stream?force_mock=true',
    [string]$JsonFile = ''
)

function Show-Usage {
    Write-Host "Usage: .\post-json.ps1 -Url <url> -JsonFile <file.json>"
    Write-Host "Example: .\post-json.ps1 -Url 'http://localhost:5000/api/ai/stream?force_mock=true' -JsonFile .\test_payload.json"
    exit 1
}

if (-not $JsonFile) { Show-Usage }

if (-not (Test-Path $JsonFile)) {
    Write-Error "Json file not found: $JsonFile"
    exit 2
}

try {
    $raw = Get-Content -Raw -Path $JsonFile -ErrorAction Stop
    $obj = $raw | ConvertFrom-Json -ErrorAction Stop
    $body = $obj | ConvertTo-Json -Depth 10 -Compress
} catch {
    Write-Error ("Invalid JSON in {0}: {1}" -f $JsonFile, $_.Exception.Message)
    exit 3
}

try {
    $resp = Invoke-RestMethod -Uri $Url -Method Post -ContentType 'application/json' -Body $body -ErrorAction Stop
    if ($null -ne $resp) {
        $resp | ConvertTo-Json -Depth 5 | Write-Output
    } else {
        Write-Output ""
    }
} catch {
    Write-Error ("Request failed: {0}" -f $_.Exception.Message)
    exit 4
}
