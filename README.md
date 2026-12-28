# Starlight ceiling: an animated theme for Claude

![White stars glowing on dark leather behind a sample conversation](images/midnight.png)

*The midnight trim on a demo page with a sample conversation. The stars move in the app.*

A theme for the Claude desktop app's Code tab, inspired by the fiber-optic star ceilings of luxury cars. Small sharp lights glow up, fade and drift slowly over smooth dark leather, with an occasional shooting star. The whole window is themed, and the sidebar picks up a soft moving glow through its frosted glass.

There are three trims:

- `midnight`: white stars on black leather (the default)
- `galaxy`: thin blue and gold wisps across navy leather
- `cognac`: warm stars on brown leather

Type `/starlight galaxy` (or `midnight`, or `cognac`) in a session to change trim. The choice is remembered for new sessions.

The app frosts its sidebar heavily, so stars there show as glow and not as sharp points. Under Reduce Motion the scene is shown still. The terminal does not draw themes.

This is an unofficial fan-made theme. It is not affiliated with any car maker or with Anthropic.

## Install

At the prompt of a terminal Claude Code session:

```
/plugin install starlight-ceiling --marketplace RunelSaetgareev/starlight-claude-theme
```

Answer `y` to add the marketplace, then press Enter to install it for your user. From a shell instead:

```
claude plugin install starlight-ceiling --marketplace RunelSaetgareev/starlight-claude-theme
```

In the desktop app, click + next to the prompt box, then Plugins, Add marketplace with `RunelSaetgareev/starlight-claude-theme`, then Add plugin.

One theme shows at a time, so turn off other theme plugins first.

## Uninstall

```
claude plugin uninstall starlight-ceiling
```
