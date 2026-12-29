#!/bin/sh
# needs playwright with chromium; runs on an emulated Quest 3
cd "$(dirname "$0")"; mkdir -p out
# in parts: ten browsers at once are too slow on a small machine
run() { for x in "$@"; do
  (timeout 90 node $x 2>&1; echo "exit $?") | sed "s/^/$x: /" &
done; wait; }
run "tp.cjs edit" "tp.cjs view" "tp.cjs take" "tp.cjs bring"
run "tp.cjs me" "tq.cjs" "tf.cjs pose" "tf.cjs act" "tf.cjs nohead"
run "tp.cjs all" "tp.cjs all2" "tp.cjs strike" "tp.cjs strike2" "tp.cjs ref"
run "tc.cjs twice" "tc.cjs crash" "tp.cjs view2" "tp.cjs cap" "tp.cjs desk"
run "tp.cjs npcvr" "tp.cjs extra"
run "tp.cjs act" "tp.cjs more" "tp.cjs more2" "tp.cjs batch"
run "tp.cjs npc" "tp.cjs npc2"
