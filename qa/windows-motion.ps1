# Only run on a disposable Windows CI worker. Disable animation effects using
# Windows itself, check the setting in a fresh headed Edge, then restore it.
$ErrorActionPreference = 'Stop'
if ($env:RUNNER_ENVIRONMENT -ne 'github-hosted' -or $env:RUNNER_OS -ne 'Windows') {
  throw 'This test requires a hosted Windows runner.'
}
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class MotionPreference {
  [DllImport("user32.dll", EntryPoint="SystemParametersInfoW", SetLastError=true)]
  public static extern bool Read(uint action, uint size, out int value, uint flags);
  [DllImport("user32.dll", EntryPoint="SystemParametersInfoW", SetLastError=true)]
  public static extern bool Set(uint action, uint size, IntPtr enabled, uint flags);
}
'@
$previous = 0
if (-not [MotionPreference]::Read(0x1042, 0, [ref]$previous, 0)) {throw 'Cannot read Windows animation effects'}
try {
  if (-not [MotionPreference]::Set(0x1043, 0, [IntPtr]::Zero, 3)) {throw 'Cannot disable animation effects'}
  $current = 1
  if (-not [MotionPreference]::Read(0x1042, 0, [ref]$current, 0) -or $current -ne 0) {throw 'Animation effects are still enabled'}
  Write-Output "Windows reports client area animations disabled"
  node qa/browser.mjs edge --system-motion
  if ($LASTEXITCODE -ne 0) {throw 'Native reduced motion failed'}
} finally {
  if (-not [MotionPreference]::Set(0x1043, 0, [IntPtr]$previous, 3)) {throw 'Unable to restore Windows preference'}
}
