.pragma library

// VPN connections from `nmcli -t -f NAME,UUID,TYPE,STATE connection show`.
// Terse mode separates fields with ':' and escapes ':' and '\' inside a field
// as '\:' and '\\', so a connection name can contain either.

var vpnTypes = ["vpn", "wireguard"]
var uuidPattern = /^[0-9a-fA-F-]{36}$/
var maxConnections = 50
var maxNameLength = 120

function splitTerse(line) {
  var fields = []
  var current = ""
  for (var i = 0; i < line.length; i++) {
    var ch = line[i]
    if (ch === "\\" && i + 1 < line.length) {
      current += line[i + 1]
      i++
    } else if (ch === ":") {
      fields.push(current)
      current = ""
    } else {
      current += ch
    }
  }
  fields.push(current)
  return fields
}

function parseConnections(raw) {
  var out = []
  var lines = String(raw || "").split("\n")
  for (var i = 0; i < lines.length && out.length < maxConnections; i++) {
    if (lines[i] === "") continue
    var f = splitTerse(lines[i])
    if (f.length < 4) continue
    var type = f[2]
    if (vpnTypes.indexOf(type) === -1) continue
    if (!uuidPattern.test(f[1])) continue
    out.push({
      name: f[0].slice(0, maxNameLength),
      uuid: f[1],
      type: type,
      state: f[3]  // "" | "activating" | "activated" | "deactivating"
    })
  }
  out.sort(function(a, b) { return a.name.localeCompare(b.name) })
  return out
}

// Keyed on what the rows render, so an unchanged poll doesn't rebuild them.
function stateKey(list) {
  var parts = []
  for (var i = 0; i < list.length; i++)
    parts.push(list[i].uuid + "=" + list[i].state + "=" + list[i].name)
  return parts.join("|")
}

// nmcli's last error line is the useful part: "Error: Connection activation
// failed: ..." Keep it short enough for a caption.
function errorText(stderr) {
  var lines = String(stderr || "").trim().split("\n")
  var last = lines.length ? lines[lines.length - 1] : ""
  last = last.replace(/^Error:\s*/, "")
  return last.slice(0, 160)
}

// Bar icon while a VPN is up: the same Wi-Fi signal level with a lock, or the
// VPN glyph on a wired link. Returns "" when the stock icon should stay.
function lockedIcon(kind, strength) {
  if (kind === "wifi") {
    var icons = ["\u{F092C}", "\u{F0921}", "\u{F0924}", "\u{F0927}", "\u{F092A}"]
    var index = strength >= 60 ? 4 : strength >= 50 ? 3 : strength >= 40 ? 2 : strength >= 15 ? 1 : 0
    return icons[index]
  }
  if (kind === "ethernet") return "\u{F0582}"
  return ""
}

function namesIn(list, state) {
  var names = []
  for (var i = 0; i < list.length; i++)
    if (list[i].state === state) names.push(list[i].name)
  return names
}
