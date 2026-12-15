#!/bin/bash
cd "$(dirname "$0")"; cat part1.js part2.js part3.js part4.js part5.js part6.js part7.js 2>/dev/null > shots.js
[ "$1" = dbg ] && cat part9_dbg.js >> shots.js
