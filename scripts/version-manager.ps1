# scripts/version-manager.ps1
try {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    [Console]::InputEncoding = [System.Text.Encoding]::UTF8
    $OutputEncoding = [System.Text.Encoding]::UTF8
} catch {}

try {
    $Host.UI.RawUI.WindowTitle = "2026 임금 배분 시뮬레이션 계산기 (비공식) - 버전 관리"
} catch {}

$rootDir = Split-Path -Parent $PSScriptRoot
Set-Location $rootDir

function Get-PackageJson {
    $pkgPath = Join-Path $rootDir "package.json"
    if (Test-Path $pkgPath) {
        return Get-Content $pkgPath -Raw -Encoding UTF8 | ConvertFrom-Json
    }
    return $null
}

function Save-PackageVersion($newVersion) {
    $pkgPath = Join-Path $rootDir "package.json"
    $rawContent = Get-Content $pkgPath -Raw -Encoding UTF8
    $updatedContent = $rawContent -replace '"version":\s*"[^"]+"', "`"version`": `"$newVersion`""
    [System.IO.File]::WriteAllText($pkgPath, $updatedContent, (New-Object System.Text.UTF8Encoding $true))
}

function Update-Changelog($version, $title, $items) {
    $changelogPath = Join-Path $rootDir "CHANGELOG.md"
    $dateStr = (Get-Date).ToString("yyyy-MM-dd")
    
    $itemLines = ""
    foreach ($item in $items) {
        $itemLines += "- $item`n"
    }

    $newEntry = "## [v$version] - $dateStr`n### $title`n$itemLines`n"

    if (Test-Path $changelogPath) {
        $oldContent = Get-Content $changelogPath -Raw -Encoding UTF8
        if ($oldContent -match "(?s)(# Changelog.*?\n\n)(.*)") {
            $header = $matches[1]
            $body = $matches[2]
            $updatedContent = $header + $newEntry + $body
        } else {
            $updatedContent = "# Changelog`n`n" + $newEntry + $oldContent
        }
    } else {
        $updatedContent = "# Changelog`n`n" + $newEntry
    }

    [System.IO.File]::WriteAllText($changelogPath, $updatedContent, (New-Object System.Text.UTF8Encoding $true))
    Write-Host " -> CHANGELOG.md 가 자동으로 갱신되었습니다." -ForegroundColor Green
}

function Show-Header {
    try { Clear-Host } catch {}
    $pkg = Get-PackageJson
    $ver = "1.1.0"
    if ($pkg -and $pkg.version) { $ver = $pkg.version }
    
    $branch = "main"
    try {
        $b = git rev-parse --abbrev-ref HEAD 2>$null
        if ($b) { $branch = $b }
    } catch {}

    Write-Host "==================================================================" -ForegroundColor Cyan
    Write-Host " 2026 임금 배분 시뮬레이션 계산기 (비공식) - 버전 관리기" -ForegroundColor Green
    Write-Host "==================================================================" -ForegroundColor Cyan
    Write-Host " [현재 버전]: v$ver   |   [현재 브랜치]: $branch   |   [저장소]: origin" -ForegroundColor Yellow
    Write-Host "------------------------------------------------------------------" -ForegroundColor Gray
}

function Fast-Push {
    Write-Host ""
    Write-Host "[1] 빠른 깃허브 푸시 (Fast Push)" -ForegroundColor Cyan
    Write-Host "현재 Git 변경 상태 확인 중..." -ForegroundColor Gray
    git status -s

    $hasChanges = (git status --porcelain)
    if (-not $hasChanges) {
        Write-Host ""
        Write-Host "알림: 스테이징하거나 커밋할 변경사항이 없습니다." -ForegroundColor Yellow
        $pushDirect = Read-Host "로컬 커밋을 원격 저장소(origin)로 바로 푸시하시겠습니까? (Y/N)"
        if ($pushDirect -match "^[Yy]") {
            Write-Host "원격 저장소(origin main)로 푸시 중..." -ForegroundColor Yellow
            git push origin main --tags
        }
        return
    }

    $defaultMsg = "update: " + (Get-Date).ToString("yyyy-MM-dd HH:mm:ss") + " 최신 수정사항 반영"
    Write-Host ""
    Write-Host "커밋 메시지를 입력하세요 (미입력 시 기본값: $defaultMsg): " -ForegroundColor Yellow
    $msg = Read-Host ">"
    if ([string]::IsNullOrWhiteSpace($msg)) { $msg = $defaultMsg }

    git add .
    git commit -m "$msg"
    Write-Host ""
    Write-Host "원격 저장소(origin main)로 푸시 중..." -ForegroundColor Yellow
    git push origin main --tags

    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "성공: 깃허브 푸시가 완료되었습니다!" -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "주의: 푸시 중 문제가 발생했습니다. 원격 저장소 권한 또는 네트워크를 확인하세요." -ForegroundColor Red
    }
}

function Release-Push {
    Write-Host ""
    Write-Host "[2] 새 버전 선언 및 릴리즈 푸시 (Release Tag & Push)" -ForegroundColor Cyan
    $pkg = Get-PackageJson
    $curVer = "1.1.0"
    if ($pkg -and $pkg.version) { $curVer = $pkg.version }
    
    $vParts = $curVer.Split('.')
    $major = [int]$vParts[0]
    $minor = 0
    if ($vParts.Length -gt 1) { $minor = [int]$vParts[1] }
    $patch = 0
    if ($vParts.Length -gt 2) { $patch = [int]$vParts[2] }

    $patchVer = "$major.$minor.$($patch + 1)"
    $minorVer = "$major.$($minor + 1).0"
    $majorVer = "$($major + 1).0.0"

    Write-Host "현재 버전: v$curVer" -ForegroundColor Yellow
    Write-Host "새 버전 유형을 선택하세요:"
    Write-Host " 1) Patch 릴리즈: v$patchVer (버그 수정 및 소규모 보완)"
    Write-Host " 2) Minor 릴리즈: v$minorVer (새로운 기능 추가, 뷰 신설)"
    Write-Host " 3) Major 릴리즈: v$majorVer (대규모 전면 개편)"
    Write-Host " 4) 사용자 직접 입력"

    $choice = Read-Host "선택 (1-4)"
    $newVer = $patchVer
    switch ($choice) {
        "1" { $newVer = $patchVer }
        "2" { $newVer = $minorVer }
        "3" { $newVer = $majorVer }
        "4" { $newVer = Read-Host "버전 번호 직접 입력 (예: 1.2.0)" }
        default { $newVer = $patchVer }
    }

    $newVer = $newVer.TrimStart('v').Trim()
    if ([string]::IsNullOrWhiteSpace($newVer)) {
        Write-Host "버전 번호가 올바르지 않습니다. 취소합니다." -ForegroundColor Red
        return
    }

    Write-Host ""
    Write-Host "버전 선언: v$newVer" -ForegroundColor Green
    Write-Host "릴리즈 대표 타이틀을 입력하세요 (예: 임금인상 차트 렌더링 버그 수정 및 안정화):" -ForegroundColor Yellow
    $relTitle = Read-Host ">"
    if ([string]::IsNullOrWhiteSpace($relTitle)) {
        $relTitle = "v$newVer 업데이트"
    }

    Write-Host ""
    Write-Host "업데이트 상세 내역 항목들을 입력하세요. (입력을 마치려면 빈 줄에서 엔터)" -ForegroundColor Yellow
    $items = @()
    $idx = 1
    while ($true) {
        $line = Read-Host "항목 $idx"
        if ([string]::IsNullOrWhiteSpace($line)) { break }
        $items += $line
        $idx++
    }
    if ($items.Count -eq 0) {
        $items += "$relTitle 반영"
    }

    Write-Host ""
    Write-Host "[처리 중] 1. package.json 버전 갱신 (v$newVer)..." -ForegroundColor Yellow
    Save-PackageVersion $newVer

    Write-Host "[처리 중] 2. CHANGELOG.md 자동 갱신..." -ForegroundColor Yellow
    Update-Changelog $newVer $relTitle $items

    Write-Host "[처리 중] 3. Git 스테이징 및 릴리즈 커밋 생성..." -ForegroundColor Yellow
    git add .
    $commitMsg = "chore(release): v$newVer - $relTitle"
    git commit -m "$commitMsg"

    Write-Host "[처리 중] 4. Git 태그 생성 (v$newVer)..." -ForegroundColor Yellow
    $tagMsg = "$relTitle`n`n" + ($items -join "`n")
    git tag -a "v$newVer" -m "$tagMsg"

    Write-Host "[처리 중] 5. 깃허브 원격 저장소(origin main 및 태그)로 푸시..." -ForegroundColor Yellow
    git push origin main --tags

    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "성공: 버전 v$newVer 이 선언되었으며, CHANGELOG 연동 및 깃허브 태그 푸시가 완료되었습니다!" -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "주의: 푸시 중 오류가 발생했습니다. 원격 저장소 연결을 확인하세요." -ForegroundColor Red
    }
}

function Show-Version-Info {
    Write-Host ""
    Write-Host "[3] 버전 정보 및 변경 이력 조회" -ForegroundColor Cyan
    $pkg = Get-PackageJson
    $curVer = "1.1.0"
    if ($pkg -and $pkg.version) { $curVer = $pkg.version }
    Write-Host " -> 현재 패키지 버전: v$curVer" -ForegroundColor Green

    Write-Host ""
    Write-Host "[Git 등록 태그 목록]" -ForegroundColor Yellow
    $tags = (git tag -l -n3 --sort=-creatordate)
    if ($tags) {
        $tags | ForEach-Object { Write-Host "   $_" -ForegroundColor White }
    } else {
        Write-Host "   (등록된 Git 태그가 없습니다.)" -ForegroundColor Gray
    }

    Write-Host ""
    Write-Host "[최근 커밋 히스토리 (최근 5건)]" -ForegroundColor Yellow
    git log --oneline -n 5

    $changelogPath = Join-Path $rootDir "CHANGELOG.md"
    if (Test-Path $changelogPath) {
        Write-Host ""
        Write-Host "[CHANGELOG.md 최신 내용 미리보기]" -ForegroundColor Yellow
        Get-Content $changelogPath -Head 20 | ForEach-Object { Write-Host "   $_" -ForegroundColor DarkGray }
    }
}

function Restore-Version {
    Write-Host ""
    Write-Host "[4] 특정 버전으로 복원 / 롤백 (Restore / Rollback)" -ForegroundColor Cyan
    Write-Host "등록된 릴리즈 태그 목록:" -ForegroundColor Yellow

    $tagList = (git tag -l --sort=-creatordate)
    if (-not $tagList) {
        Write-Host "복원할 수 있는 Git 태그가 존재하지 않습니다." -ForegroundColor Red
        return
    }

    $i = 1
    foreach ($t in $tagList) {
        Write-Host " [$i] $t"
        $i++
    }

    $sel = Read-Host "`n복원하려는 태그 번호를 선택하세요 (1-$($tagList.Count), 취소: 0)"
    $selIdx = [int]$sel - 1
    if ($selIdx -lt 0 -or $selIdx -ge $tagList.Count) {
        Write-Host "취소되었습니다." -ForegroundColor Yellow
        return
    }

    $targetTag = $tagList[$selIdx]
    Write-Host ""
    Write-Host "선택된 버전 태그: $targetTag" -ForegroundColor Magenta
    Write-Host "복원 방식을 선택하세요:"
    Write-Host " 1) [안전 권장] 해당 버전 시점의 새 탐색 브랜치 생성"
    Write-Host " 2) 현재 작업 트리를 해당 버전 상태로 체크아웃 (Detached HEAD)"
    Write-Host " 3) [주의] 현재 main 브랜치를 해당 버전으로 강제 리셋 (git reset --hard)"

    $mode = Read-Host "선택 (1-3, 취소: 0)"
    switch ($mode) {
        "1" {
            $branchName = "restore-" + $targetTag + "-" + (Get-Date).ToString("yyyyMMdd-HHmm")
            git checkout -b "$branchName" "$targetTag"
            Write-Host ""
            Write-Host "성공: 새 브랜치 [$branchName] 로 $targetTag 시점이 안전하게 복원되었습니다!" -ForegroundColor Green
        }
        "2" {
            git checkout "$targetTag"
            Write-Host ""
            Write-Host "성공: $targetTag 버전 시점으로 체크아웃되었습니다." -ForegroundColor Green
        }
        "3" {
            $confirm = Read-Host "경고: 현재 main 브랜치의 커밋이 해당 시점으로 되돌아갑니다. 계속하시겠습니까? (yes/no)"
            if ($confirm -eq "yes") {
                git reset --hard "$targetTag"
                Write-Host ""
                Write-Host "성공: main 브랜치가 $targetTag 시점으로 리셋되었습니다." -ForegroundColor Yellow
            } else {
                Write-Host "취소되었습니다." -ForegroundColor Gray
            }
        }
        default {
            Write-Host "취소되었습니다." -ForegroundColor Gray
        }
    }
}

# 메인 루프
while ($true) {
    Show-Header
    Write-Host " [1] 빠른 깃허브 푸시 (Fast Push)"
    Write-Host " [2] 새 버전 선언 및 릴리즈 푸시 (Release Tag & Push + CHANGELOG 자동 연동)"
    Write-Host " [3] 버전 정보 및 변경 이력 조회 (Version History)"
    Write-Host " [4] 특정 버전으로 복원 / 롤백 (Restore / Rollback)"
    Write-Host " [5] 로컬 서비스 시작 (start-local.ps1 실행)"
    Write-Host " [0] 종료"
    Write-Host "------------------------------------------------------------------" -ForegroundColor Gray

    $choice = Read-Host "실행할 작업 번호를 입력하세요"
    switch ($choice) {
        "1" { Fast-Push; Read-Host "`n계속하려면 엔터를 누르세요..." }
        "2" { Release-Push; Read-Host "`n계속하려면 엔터를 누르세요..." }
        "3" { Show-Version-Info; Read-Host "`n계속하려면 엔터를 누르세요..." }
        "4" { Restore-Version; Read-Host "`n계속하려면 엔터를 누르세요..." }
        "5" { 
            Write-Host "로컬 서비스를 시작합니다..." -ForegroundColor Green
            $startScript = Join-Path $PSScriptRoot "start-local.ps1"
            & $startScript
            Read-Host "`n계속하려면 엔터를 누르세요..."
        }
        "0" { Write-Host "`n프로그램을 종료합니다." -ForegroundColor Green; break }
        default { Write-Host "잘못된 선택입니다." -ForegroundColor Red; Start-Sleep -Seconds 1 }
    }
}
