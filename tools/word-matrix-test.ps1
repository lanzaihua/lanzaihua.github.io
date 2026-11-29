$ErrorActionPreference='Stop'
$log='D:\work\live-main\debug\word-matrix.log'
"start $(Get-Date -Format o)" | Set-Content $log
$word=New-Object -ComObject Word.Application
$word.Visible=$false
$word.DisplayAlerts=0
$word.AutomationSecurity=3
$docx='D:\work\live-main\debug\export-matrix.docx'
$doc=$word.Documents.Open($docx,$false,$true,$false)
"opened pages=$($doc.ComputeStatistics(2))" | Add-Content $log
$pdf='D:\work\live-main\debug\export-matrix.pdf'
$doc.ExportAsFixedFormat($pdf,17)
"pdf size=$((Get-Item $pdf).Length)" | Add-Content $log
$doc.Close(0)
$word.Quit()
"done" | Add-Content $log
