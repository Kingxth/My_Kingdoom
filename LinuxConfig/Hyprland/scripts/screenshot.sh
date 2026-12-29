
#!/usr/bin/env bash

DIR="$HOME/Pictures/Screenshots"
mkdir -p "$DIR"

FILE="$DIR/$(date +%Y-%m-%d_%H-%M-%S).png"
TEMP="/tmp/hypr-screenshot-$$.png"

cleanup() {
    rm -f "$TEMP"
}

trap cleanup EXIT

case "$1" in
    region)
        GEOMETRY=$(slurp \
            -b '#00000088' \
            -c '#cccccc' \
            -s '#ffffff22' \
            -w 2) || exit 0

        [ -n "$GEOMETRY" ] || exit 0

        grim -g "$GEOMETRY" "$TEMP" || exit 1
        swappy -f "$TEMP"
        ;;

    screen)
        grim "$TEMP" || exit 1
        swappy -f "$TEMP"
        ;;

    window)
        GEOMETRY=$(hyprctl activewindow -j | jq -r '
            "\(.at[0]),\(.at[1]) \(.size[0])x\(.size[1])"
        ')

        grim -g "$GEOMETRY" "$TEMP" || exit 1
        swappy -f "$TEMP"
        ;;

    *)
        echo "Uso: screenshot.sh {region|screen|window}"
        exit 1
        ;;
esac

