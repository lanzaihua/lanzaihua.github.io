param(
  [Parameter(Mandatory=$true)][string]$Docx,
  [Parameter(Mandatory=$true)][string]$Pdf
)
$ErrorActionPreference = 'Stop'
if (!(Test-Path $Docx)) { Write-Output "MISSING_DOCX $Docx"; exit 2 }
$word = $null
try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0
  $word.AutomationSecurity = 3
  $doc = $word.Documents.OpenNoRepairDialog((Resolve-Path $Docx).Path, $false, $true)
  $pages = $doc.ComputeStatistics(2)
  $words = $doc.ComputeStatistics(0)
  $doc.ExportAsFixedFormat((Join-Path (Split-Path -Parent $Pdf) (Split-Path -Leaf $Pdf)), 17)
  $doc.Close(0)
  if (!(Test-Path $Pdf)) { throw "PDF not created: $Pdf" }
  $size = (Get-Item $Pdf).Length
  Write-Output "OK pages=$pages words=$words bytes=$size pdf=$Pdf"
} catch {
  Write-Output "WORD_ERROR $($_.Exception.Message)"
  exit 3
} finally {
  if ($word) { try { $word.Quit() } catch {} }
}
