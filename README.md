# enginefs
Simple layer to use and manage torrent-stream engines and access them through HTTP / FUSE. 

Somewhat similar to peerflix-server, but allows more sophisticated management, such as automatically closing torrent-stream's after some time of inactivity, etc.

Wishlist:
* HLS support - allow live transcoding to HLS
* FUSE support

# Example:
```javascript
var enginefs = require("enginefs");

// Set engine - standard torrent-stream would do the trick
enginefs.engine = require("torrent-stream");

// After 20s of inactivity we consider a HTTP stream to be inactive, and if an engine (infoHash) has had no active streams for 2 minutes we destroy it
enginefs.STREAM_TIMEOUT = 20*1000;
enginefs.ENGINE_TIMEOUT = 2*60*1000;

// Init the server, try different ports
var server = enginefs.http();
server.listen(10000);

server.on("listening", function() {
    enginefs.baseUrlLocal = "http://localhost:" + server.address().port;
    enginefs.baseUrl = "http://localhost:" + server.address().port;
    console.log("EngineFS server started at " + enginefs.baseUrl);
});

// You can use middlewares
enginefs.middleware(function(path, req, res, next) {
    console.log("-> "+req.url); // Logging purposes
    next();
});

// Init an engine when we request it
enginefs.on("request", function(hash) {
    enginefs.create(hash, {
        path: os.tmpdir() + '/' + hash,
        // put any torrent-stream parameters in here, like path
        peerSearch: { min: 40, max: 150, cooloff_time: 30, cooloff_requests: 15, sources: [ "dht:"+hash ] }
    })
});

// Stream Big Buck Bunny
// vlc http://localhost:10000/2f24d03eab998ca672b8c1ef567a184609236c02/0

// Stream Wizard Of Oz
// vlc http://localhost:10000/24c8802e2624e17d46cd555f364debd949f2c81e/0
```

# Encryption

Connections to peers can use the standard BitTorrent protocol encryption (MSE/PE):

* `"disabled"` (or `false`, the default): plaintext only
* `"enabled"` (or `true`): tries encryption first, falls back to plaintext
* `"required"`: encrypted connections only

```javascript
// Default for all engines, including those created by opening a stream URL
enginefs.encryption = "enabled";

// For a single engine; getDefaults() can return it as well
enginefs.create(hash, { encryption: "required" });
```

Over HTTP, `/:infoHash/create` and `/create` accept `encryption` in their body. Invalid values get a 400.

The mode is set when an engine is created: asking for another one while the engine exists has no effect. `opts.encryption` in the stats is the mode in use, and `wires[].encrypted` tells which connections are encrypted.

This needs a `torrent-stream` with support for the `encryption` option. Others ignore `"enabled"`, while `"required"` fails (501 over HTTP) instead of using plaintext.
