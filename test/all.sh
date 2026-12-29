#!/bin/sh
# needs playwright with chromium; runs on an emulated Quest 3
cd "$(dirname "$0")"; mkdir -p out
# in parts: ten browsers at once are too slow on a small machine
run() { for x in "$@"; do
  (timeout 58 node $x 2>&1; echo "exit $?") | sed "s/^/$x: /" &
done; wait; }
run "tp.cjs edit" "tp.cjs view" "tp.cjs take" "tp.cjs bring"
run "tp.cjs me" "tq.cjs" "tf.cjs pose" "tf.cjs act" "tf.cjs nohead" "tc.cjs twice"
run "tp.cjs all" "tp.cjs all2"
run "tc.cjs crash" "tp.cjs act"
