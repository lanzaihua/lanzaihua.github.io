$ErrorActionPreference = 'Stop'
$repo = 'D:\work\live-main'
$docx = Join-Path $repo 'debug\export-verify.docx'
$pdf  = Join-Path $repo 'debug\export-verify-word.pdf'
if (!(Test-Path $docx)) { throw "missing $docx" }
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  $doc = $word.Documents.Open($docx, $false, $true)
  $pages = $doc.ComputeStatistics(2)
  $words = $doc.ComputeStatistics(0)
  $chars = $doc.ComputeStatistics(3)
  $doc.ExportAsFixedFormat($pdf, 17)
  $doc.Close(0)
  Write-Output "WORD_OK pages=$pages words=$words chars=$chars pdf=$pdf"
} finally {
  $word.Quit()
}
