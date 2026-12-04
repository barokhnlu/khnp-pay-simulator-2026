# scripts/start-local.ps1
try {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    [Console]::InputEncoding = [System.Text.Encoding]::UTF8
    $OutputEncoding = [System.Text.Encoding]::UTF8
} catch {}

try {
    $Host.UI.RawUI.WindowTitle = "2026 임금 배분 시뮬레이션 계산기 (비공식) - 로컬 서버"
} catch {}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " 2026 임금 배분 시뮬레이션 계산기 (비공식) - 로컬 서비스 시작" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan

$port = 5173
$targetUrl = "http://localhost:$port"

# Windows Junction / Symlink 경로 보정 (Vite 모듈 트랜스파일 경로 불일치 방지)
try {
    $realPath = node -e "process.stdout.write(require('fs').realpathSync(process.cwd()))" 2>$null
    if ($realPath -and (Test-Path $realPath)) {
        Set-Location $realPath
    }
} catch {}

# 1. 5173 포트를 사용 중인 기존 프로세스 검색 및 종료
Write-Host ""
Write-Host "[1/3] 기존 실행 중인 로컬 서비스(포트 $port) 점검 중..." -ForegroundColor Yellow

try {
    $connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connections) {
        $killedPids = @()
        foreach ($conn in $connections) {
            $pidToKill = $conn.OwningProcess
            if ($pidToKill -and $pidToKill -ne 0 -and ($killedPids -notcontains $pidToKill)) {
                $killedPids += $pidToKill
                try {
                    $proc = Get-Process -Id $pidToKill -ErrorAction SilentlyContinue
                    if ($proc) {
                        Write-Host " -> 포트 $port 점유 프로세스 발견: $($proc.ProcessName) (PID: $pidToKill). 종료합니다..." -ForegroundColor Magenta
                        Stop-Process -Id $pidToKill -Force -ErrorAction SilentlyContinue
                    }
                } catch {
                    Write-Host " -> 프로세스(PID: $pidToKill) 종료 알림: $_" -ForegroundColor DarkGray
                }
            }
        }
        Start-Sleep -Seconds 1
        Write-Host " -> 기존 서비스 프로세스 정리가 완료되었습니다." -ForegroundColor Green
    } else {
        Write-Host " -> 포트 $port 에 실행 중인 기존 프로세스가 없습니다. (정상)" -ForegroundColor Gray
    }
} catch {
    Write-Host " -> 포트 점검을 건너뜁니다." -ForegroundColor DarkGray
}

# 2. 로컬 서비스 시작
Write-Host ""
Write-Host "[2/3] Vite 로컬 웹 개발 서버를 구동합니다..." -ForegroundColor Yellow
Write-Host " -> 접속 주소: $targetUrl" -ForegroundColor Cyan
Write-Host " -> 브라우저가 자동으로 열립니다. (종료하려면 터미널에서 Ctrl + C)" -ForegroundColor DarkGray

# 3. npm run dev 실행 (--open 옵션으로 브라우저 자동 오픈)
npm run dev -- --open --port $port
