// Protocol encryption (MSE/PE) modes, as understood by torrent-stream's `encryption` option
var MODES = ["disabled", "enabled", "required"];

// Returns the mode for a value (true/false are aliases of enabled/disabled), or null when it is not valid
module.exports = function parseEncryption(value)
{
    if (value === true) return "enabled";
    if (value === false) return "disabled";
    return MODES.indexOf(value) === -1 ? null : value;
};
