Option Explicit
Dim sh, fso, folder, py, cmd
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
folder = fso.GetParentFolderName(WScript.ScriptFullName)
py = "pythonw.exe"
cmd = Chr(34) & py & Chr(34) & " " & Chr(34) & folder & "\START_EDUPILOT.py" & Chr(34)
On Error Resume Next
sh.Run cmd, 0, False
If Err.Number <> 0 Then
  Err.Clear
  py = "pyw.exe"
  cmd = Chr(34) & py & Chr(34) & " " & Chr(34) & folder & "\START_EDUPILOT.py" & Chr(34)
  sh.Run cmd, 0, False
End If
If Err.Number <> 0 Then
  MsgBox "برای اجرای EDUPILOT باید Python 3 نصب باشد. سپس دوباره روی START_EDUPILOT.vbs دوبار کلیک کن.", vbExclamation, "EDUPILOT"
End If
