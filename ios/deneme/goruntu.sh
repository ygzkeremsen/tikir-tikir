#!/bin/bash
# iPhone benzetiminde uygulamayı ekran ekran açıp görüntü alır. Kullanım: goruntu.sh <App yolu> <çıktı klasörü>
set -e
B=com.tikirtikir.app; C="$2"; mkdir -p "$C"
R=$(xcrun simctl list runtimes -j | python3 -c "import json,sys; L=[r for r in json.load(sys.stdin)['runtimes'] if r['isAvailable'] and r['identifier'].split('.')[-1].startswith('iOS')]; print(sorted(L,key=lambda r:[int(x) for x in r['version'].split('.')])[-1]['identifier'])")
T=$(xcrun simctl list devicetypes -j | python3 -c "import json,sys; L=[d['identifier'] for d in json.load(sys.stdin)['devicetypes'] if d['name'] in ('iPhone 16 Pro Max','iPhone 17 Pro Max')]; print(L[0])")
echo "$R $T"; U=$(xcrun simctl create tikir "$T" "$R"); xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b >/dev/null
xcrun simctl status_bar "$U" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 --cellularBars 4
xcrun simctl install "$U" "$1"
S="$(xcrun simctl get_app_container "$U" $B data)/Documents/sonuc.txt"
for x in home:light:tr radar:light:tr trials:light:tr goal:light:tr list:light:tr cal:light:tr home:dark:tr home:light:en radar:light:en trials:light:en goal:light:en list:light:en cal:light:en home:dark:en; do
  IFS=: read -r e t d <<<"$x"; xcrun simctl ui "$U" appearance "$t"
  K=$( (echo "const EKRAN='$e', TEMA='$t', DIL='$d';"; cat "$(dirname "$0")/goruntu.js") | base64 | tr -d '\n')
  xcrun simctl terminate "$U" $B 2>/dev/null || true; rm -f "$S"
  SIMCTL_CHILD_TIKIR_DENEME="$K" xcrun simctl launch "$U" $B; for i in $(seq 60); do [ -f "$S" ] && break; sleep 1; done; sleep 1
  xcrun simctl io "$U" screenshot "$C/$d-$t-$e.png"
  echo "== $x"; cat "$S" || { echo "::error::$x açılmadı"; exit 1; }
done
xcrun simctl spawn "$U" log show --last 5m --predicate 'process == "TikirTikir" AND messageType >= 16' --style compact 2>/dev/null | tail -30 || true
