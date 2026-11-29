$ErrorActionPreference='Stop'
$log='D:\work\live-main\debug\word-min.log'
"start $(Get-Date -Format o)" | Set-Content $log
$word=New-Object -ComObject Word.Application
"created $($word.Version)" | Add-Content $log
$word.Visible=$false
$word.DisplayAlerts=0
$word.AutomationSecurity=3
"configured" | Add-Content $log
$doc=$word.Documents.Add()
"added" | Add-Content $log
$doc.Content.Text='Hello Word export test 中文 测试'
$pdf='D:\work\live-main\debug\word-min.pdf'
$doc.ExportAsFixedFormat($pdf,17)
"saved $pdf exists=$(Test-Path $pdf)" | Add-Content $log
$doc.Close(0)
$word.Quit()
"done" | Add-Content $log
