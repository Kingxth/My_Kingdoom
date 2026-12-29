
-- =========================================
-- HYPRLAND 0.57.2
-- Minimalist aesthetic configuration
-- NVIDIA RTX 3050 | 1920x1080 | 144Hz
-- =========================================


------------------
-- ENVIRONMENT
------------------

hl.env("XCURSOR_SIZE", "24")
hl.env("HYPRCURSOR_SIZE", "24")


------------------
-- MONITOR
------------------

hl.monitor({
    output   = "",
    mode     = "highrr",
    position = "auto",
    scale    = 1,
})


------------------
-- PROGRAMS
------------------

local terminal    = "kitty"
local launcher    = "fuzzel"
local fileManager = "thunar"


------------------
-- AUTOSTART
------------------

hl.on("hyprland.start", function()
    hl.exec_cmd("waybar")
    hl.exec_cmd("mako")
    hl.exec_cmd("hyprpaper")
end)


------------------
-- GENERAL
------------------

hl.config({
    general = {
        gaps_in = 5,
        gaps_out = 5,

        border_size = 2,

        layout = "dwindle",

        resize_on_border = true,
        allow_tearing = false,
    },

    decoration = {
        rounding = 5,
        rounding_power = 2,

        active_opacity = 1.0,
        inactive_opacity = 1.0,

        shadow = {
            enabled = false,
        },

        blur = {
            enabled = false,
        },
    },

    animations = {
        enabled = false,
    },

    input = {
        kb_layout = "us,pt,ru",
        follow_mouse = 1,
        sensitivity = 0,
    },

    dwindle = {
        preserve_split = true,
    },

    misc = {
        force_default_wallpaper = -1,
        disable_hyprland_logo = true,
    },
})


------------------
-- KEYBINDINGS
------------------

local mainMod = "SUPER"


-- Applications

hl.bind(mainMod .. " + RETURN",
    hl.dsp.exec_cmd(terminal))

hl.bind("CTRL + ALT + T",
    hl.dsp.exec_cmd(terminal))

hl.bind(mainMod .. " + D",
    hl.dsp.exec_cmd(launcher))

hl.bind(mainMod .. " + E",
    hl.dsp.exec_cmd(fileManager))


-- Keyboard layouts

hl.bind("SHIFT + TAB",
    hl.dsp.exec_cmd("~/.config/hypr/scripts/keyboard-layout.sh"))

-- Window management

hl.bind(mainMod .. " + Q",
    hl.dsp.window.close())

hl.bind(mainMod .. " + F",
    hl.dsp.window.fullscreen())

hl.bind(mainMod .. " + V",
    hl.dsp.window.float({ action = "toggle" }))

-- Layout switching

hl.bind(mainMod .. " + M",
    hl.dsp.exec_cmd(
        "hyprctl eval 'hl.config({ general = { layout = \"master\" } })'"
    ))

hl.bind(mainMod .. " + N",
    hl.dsp.exec_cmd(
        "hyprctl eval 'hl.config({ general = { layout = \"dwindle\" } })'"
    ))
-- Focus navigation

hl.bind(mainMod .. " + LEFT",
    hl.dsp.focus({ direction = "left" }))

hl.bind(mainMod .. " + RIGHT",
    hl.dsp.focus({ direction = "right" }))

hl.bind(mainMod .. " + UP",
    hl.dsp.focus({ direction = "up" }))

hl.bind(mainMod .. " + DOWN",
    hl.dsp.focus({ direction = "down" }))


-- Workspaces

for i = 1, 10 do
    local key = i % 10

    hl.bind(mainMod .. " + " .. key,
        hl.dsp.focus({ workspace = i }))

    hl.bind(mainMod .. " + SHIFT + " .. key,
        hl.dsp.window.move({ workspace = i }))
end


-- Screenshots

hl.bind("PRINT",
    hl.dsp.exec_cmd("~/.config/hypr/scripts/screenshot.sh region"))

hl.bind("SHIFT + PRINT",
    hl.dsp.exec_cmd("~/.config/hypr/scripts/screenshot.sh screen"))

hl.bind("CTRL + PRINT",
    hl.dsp.exec_cmd("~/.config/hypr/scripts/screenshot.sh window"))
