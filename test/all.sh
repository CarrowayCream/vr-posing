#!/bin/sh
# needs playwright with chromium; runs on an emulated Quest 3
cd "$(dirname "$0")"; mkdir -p out
for x in "tq.cjs" "tf.cjs pose" "tf.cjs act" "tf.cjs nohead" "tc.cjs twice" "tc.cjs crash" "tp.cjs edit" "tp.cjs view" "tp.cjs take" "tp.cjs bring"; do
  (timeout 58 node $x 2>&1; echo "exit $?") | sed "s/^/$x: /" &
done; wait
