; Per-user installer, built by tools/windows.sh
Unicode true
!include MUI2.nsh
!include FileFunc.nsh
!include LogicLib.nsh
!define APP "SciScene"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SciScene"
Name "${APP}"
OutFile "${OUT}"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\${APP}"
InstallDirRegKey HKCU "Software\${APP}" "Dir"
SetCompressor /SOLID lzma
VIProductVersion "${VNUM}.0"
VIAddVersionKey ProductName "${APP}"
VIAddVersionKey FileDescription "${APP} Setup"
VIAddVersionKey FileVersion "${VERSION}"
VIAddVersionKey LegalCopyright "Sorush Davar"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP}.exe"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

!macro OLDNAME N
  ReadRegStr $2 HKCU "Software\${N}" "Dir"
  ${If} $2 != ""
  ${AndIf} ${FileExists} "$2\Uninstall.exe"
    ExecWait '"$2\Uninstall.exe" /S _?=$2'
    Delete "$2\Uninstall.exe"
    RMDir "$2"
  ${EndIf}
!macroend

Section "Install"
  SetOutPath "$INSTDIR"
  ; wait for a running copy to close (the program starts this setup itself when it renews itself)
  StrCpy $1 0
  again:
  IfFileExists "$INSTDIR\${APP}.exe" 0 fresh
    ClearErrors
    Delete "$INSTDIR\${APP}.exe"
    IfErrors 0 fresh
      IntOp $1 $1 + 1
      Sleep 500
      IntCmp $1 40 0 again
      MessageBox MB_ICONEXCLAMATION "${APP} is open. Close it, then run this setup again." /SD IDOK
      Abort
  fresh:
  ; files of the version before this one, so that nothing old stays behind
  IfFileExists "$INSTDIR\Uninstall.exe" 0 +2
    ExecWait '"$INSTDIR\Uninstall.exe" /S _?=$INSTDIR'
  ; the program's earlier names; their projects stay and are taken over by the new one
  !insertmacro OLDNAME "Simplifig"
  !insertmacro OLDNAME "Scientific Illustration Studio"
  ; the folder may have gone with the old version
  SetOutPath "$TEMP"
  SetOutPath "$INSTDIR"
  File /r "${SRC}\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\${APP}.exe"
  CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\${APP}.exe"
  WriteRegStr HKCU "Software\${APP}" "Dir" "$INSTDIR"
  WriteRegStr HKCU "Software\Classes\.sciscene" "" "SciScene.Project"
  WriteRegStr HKCU "Software\Classes\.simplifig" "" "SciScene.Project"
  WriteRegStr HKCU "Software\Classes\.scifig" "" "SciScene.Project"
  WriteRegStr HKCU "Software\Classes\SciScene.Project" "" "${APP} project"
  WriteRegStr HKCU "Software\Classes\SciScene.Project\DefaultIcon" "" "$INSTDIR\${APP}.exe,0"
  WriteRegStr HKCU "Software\Classes\SciScene.Project\shell\open\command" "" '"$INSTDIR\${APP}.exe" "%1"'
  WriteRegStr HKCU "${KEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "Publisher" "Sorush Davar"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\${APP}.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${KEY}" "EstimatedSize" "$0"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  ; after renewing itself the program opens again
  ${GetParameters} $3
  ClearErrors
  ${GetOptions} $3 "--force-run" $4
  IfErrors +2 0
    Exec '"$INSTDIR\${APP}.exe"'
SectionEnd

Section "Uninstall"
  ; only the files this setup put there; projects live elsewhere and stay, unless the person wants them gone
  ${IfNot} ${Silent}
    MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Also delete the projects, versions and settings kept inside ${APP} on this computer?$\r$\n$\r$\nFiles you saved yourself stay in any case. This cannot be undone." /SD IDNO IDNO keepdata
      RMDir /r "$APPDATA\${APP}"
    keepdata:
  ${EndIf}
  !include "files.nsh"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\${APP}.lnk"
  Delete "$DESKTOP\${APP}.lnk"
  DeleteRegKey HKCU "Software\${APP}"
  DeleteRegKey HKCU "Software\Classes\SciScene.Project"
  DeleteRegKey HKCU "Software\Classes\.sciscene"
  DeleteRegKey HKCU "Software\Classes\.simplifig"
  DeleteRegKey HKCU "Software\Classes\.scifig"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
