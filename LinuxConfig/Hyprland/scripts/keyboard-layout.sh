#!/usr/bin/env bash

hyprctl switchxkblayout current next

sleep 0.15

LAYOUT=$(hyprctl devices -j | jq -r '
    .keyboards[]
    | select(.main == true)
    | .active_keymap
')

notify-send \
    -a "Hyprland" \
    -h string:x-canonical-private-synchronous:keyboard-layout \
    "Keyboard layout" \
    "$LAYOUT"

