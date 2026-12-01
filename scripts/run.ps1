param(
    [string]$AwsProfile = $env:AWS_PROFILE,
    [switch]$SignIn,
    [switch]$UseLocalSettings
)

$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$previousEnvironment = @{}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Install Docker Desktop with the Linux container engine before running Melodex.'
}
if (-not $AwsProfile) {
    $AwsProfile = 'aevum'
}

Push-Location $projectRoot
try {
    if ($UseLocalSettings) {
        & (Join-Path $PSScriptRoot 'setup-neon.ps1')
    } else {
        $settingNames = [ordered]@{
            DATABASE_URL        = 'production_database_url'
            DATABASE_USERNAME   = 'production_database_username'
            DATABASE_PASSWORD   = 'production_database_password'
            SHAZAM_RAPIDAPI_KEY = 'rapidapi_key'
            ADMIN_USERNAME      = 'admin_username'
            ADMIN_PASSWORD      = 'admin_password'
        }

        $localSettings = $null
        try {
            $composeConfig = & docker compose config --format json 2>$null
            if ($LASTEXITCODE -eq 0) {
                $localSettings = (($composeConfig -join "`n") | ConvertFrom-Json).services.web.environment
            }
        } catch {
            # Compose expects database settings that a fresh checkout does not have yet.
        } finally {
            $composeConfig = $null
        }

        $missingSettings = @($settingNames.Keys | Where-Object {
            $value = if ($localSettings) { $localSettings.PSObject.Properties[$_].Value }
            [string]::IsNullOrWhiteSpace($value) -or
                $value -match 'YOUR_NEON|^replace-with-' -or
                ($_ -eq 'ADMIN_PASSWORD' -and $value -eq 'password123')
        })

        if ($missingSettings.Count -gt 0) {
            if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
                throw 'Install AWS CLI v2 to load the shared settings, or run .\scripts\run.ps1 -UseLocalSettings with your own .env.'
            }

            $awsArgs = @('--profile', $AwsProfile, '--region', 'ap-southeast-2')
            if ($SignIn) {
                & aws login @awsArgs
                if ($LASTEXITCODE -ne 0) {
                    throw 'AWS sign-in did not complete.'
                }
            }

            $runtimeJson = & aws secretsmanager get-secret-value @awsArgs --secret-id 'melodex/runtime' `
                --query SecretString --output text --no-cli-pager --no-cli-auto-prompt
            if ($LASTEXITCODE -ne 0) {
                throw "Could not read the shared settings with AWS profile '$AwsProfile'. Use an authorized profile. If the session has expired, rerun .\scripts\run.ps1 -SignIn."
            }
            try {
                $runtime = ($runtimeJson -join "`n") | ConvertFrom-Json
            } catch {
                throw 'The Melodex runtime secret did not contain valid JSON.'
            } finally {
                $runtimeJson = $null
            }

            foreach ($name in $settingNames.Keys) {
                $secretKey = $settingNames[$name]
                $value = $runtime.PSObject.Properties[$secretKey].Value
                if ($value -isnot [string] -or [string]::IsNullOrWhiteSpace($value)) {
                    throw "The Melodex runtime secret is missing '$secretKey'."
                }
                $previousEnvironment[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
                [Environment]::SetEnvironmentVariable($name, $value, 'Process')
            }
            $runtime = $null
            Write-Host 'Loaded shared Melodex settings from AWS Secrets Manager for this run.'
        }
    }

    docker compose config --quiet
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }

    docker compose up --build
    exit $LASTEXITCODE
} finally {
    foreach ($name in $previousEnvironment.Keys) {
        [Environment]::SetEnvironmentVariable($name, $previousEnvironment[$name], 'Process')
    }
    Pop-Location
}
