# omarchy-network-vpn-plugin

A clone of the [Omarchy](https://omarchy.org/) shell's built-in network panel
(`omarchy.network`) that adds VPN controls:

- **VPN section** in the network panel listing every NetworkManager VPN and
  WireGuard connection, each with an on/off switch. Click a row, or move to it
  with `j`/`k` and press Enter. Failures show NetworkManager's error inline.
- **Bar icon shows VPN state.** While a VPN is connected the Wi-Fi icon turns
  into the lock variant at the same signal strength (a VPN shield on wired),
  and the tooltip names the active VPN. It follows changes made anywhere
  (`nmcli`, scripts) through `nmcli monitor`, no polling.
- **IPC:** `omarchy-shell badger2k.network toggleVpn <name-or-uuid>`, for keybindings.

Everything else (Wi-Fi list, DNS provider, band selection, QR, speed test)
is the stock panel.

## Install

```bash
git clone https://github.com/badger2k/omarchy-network-vpn-plugin
cp -r omarchy-network-vpn-plugin/badger2k.network ~/.config/omarchy/plugins/
```

Then replace `omarchy.network` with `badger2k.network` in the `bar.layout`
section of `~/.config/omarchy/shell.json`, and run `omarchy restart shell`.

The manifest declares `"clonedFrom": "omarchy.network"`, so shortcuts that
open the stock panel (`Super+Ctrl+N`) open this one instead. To go back,
put `omarchy.network` back in `shell.json`.

To install it under your own id, rename the folder to `<you>.network` and
replace `badger2k.network` in `manifest.json` and `Panel.qml`.

## Requirements

- NetworkManager (`nmcli`). WireGuard works natively. OpenVPN and other VPN
  types need their NetworkManager plugin, e.g. `networkmanager-openvpn`.
- VPNs that ask for a password need a NetworkManager secret agent running.

## Notes

This is a copy of Omarchy's own panel, so Omarchy updates to the stock
network panel don't reach it. The VPN additions live in `Vpn.js` and in the
`VPN` blocks of `Panel.qml`, so they can be carried over to a fresh clone.

Based on the network panel from [Omarchy](https://github.com/basecamp/omarchy),
MIT licensed. See [LICENSE](LICENSE).
