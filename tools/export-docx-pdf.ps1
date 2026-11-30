param(
  [Parameter(Mandatory=$true)][string]$Docx,
  [Parameter(Mandatory=$true)][string]$Pdf,
  [ValidateSet('Word', 'WPS')][string]$Engine = 'Word'
)
$ErrorActionPreference = 'Stop'
if (!(Test-Path $Docx)) { Write-Output "MISSING_DOCX $Docx"; exit 2 }
$app = $null
$doc = $null
try {
  $comClass = if ($Engine -eq 'WPS') { 'KWps.Application' } else { 'Word.Application' }
  try {
    $app = New-Object -ComObject $comClass
  } catch {
    Write-Output "OFFICE_UNAVAILABLE $Engine $($_.Exception.Message)"
    exit 4
  }
  $app.Visible = $false
  if ($Engine -eq 'Word') {
    $app.DisplayAlerts = 0
    $app.AutomationSecurity = 3
    $doc = $app.Documents.OpenNoRepairDialog((Resolve-Path $Docx).Path, $false, $true)
  } else {
    $doc = $app.Documents.Open((Resolve-Path $Docx).Path, $false, $true)
  }
  $pages = $doc.ComputeStatistics(2)
  $words = $doc.ComputeStatistics(0)
  $pdfDir = (Resolve-Path (Split-Path -Parent $Pdf)).Path
  $pdfPath = Join-Path $pdfDir (Split-Path -Leaf $Pdf)
  $doc.ExportAsFixedFormat($pdfPath, 17)
  if (!(Test-Path -LiteralPath $pdfPath)) { throw "PDF not created: $pdfPath" }
  $size = (Get-Item -LiteralPath $pdfPath).Length
  Write-Output "OK pages=$pages words=$words bytes=$size pdf=$pdfPath"
} catch {
  Write-Output "OFFICE_ERROR $Engine $($_.Exception.Message)"
  exit 3
} finally {
  if ($doc) { try { $doc.Close(0) } catch {} }
  if ($app) { try { $app.Quit() } catch {} }
}
