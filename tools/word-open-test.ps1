$ErrorActionPreference='Stop'
$log='D:\work\live-main\debug\word-open.log'
"start $(Get-Date -Format o)" | Set-Content $log
$word=New-Object -ComObject Word.Application
$word.Visible=$false
$word.DisplayAlerts=0
$word.AutomationSecurity=3
$docx='D:\work\live-main\debug\export-verify.docx'
"opening" | Add-Content $log
try {
  $doc=$word.Documents.OpenNoRepairDialog($docx,$false,$true)
  "opened pages=$($doc.ComputeStatistics(2))" | Add-Content $log
  $pdf='D:\work\live-main\debug\export-verify-word.pdf'
  $doc.ExportAsFixedFormat($pdf,17)
  "saved exists=$(Test-Path $pdf) size=$((Get-Item $pdf).Length)" | Add-Content $log
  $doc.Close(0)
} catch {
  "ERR $($_.Exception.Message)" | Add-Content $log
}
$word.Quit()
"done" | Add-Content $log
