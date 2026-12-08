(function () {
  // Comet OS — UV config pointed at your Cloudflare worker
  var path = location.pathname || "/";
  var dir = path.replace(/\/[^\/]*$/, "/");
  if (dir.indexOf("/uv/") !== -1) dir = dir.replace(/\/uv\/.*$/, "/");
  if (dir.indexOf("/service/") !== -1) dir = dir.replace(/\/service\/.*$/, "/");
  var base = dir.replace(/\/$/, "");
  function join(p) { return base ? base + p : p; }

  var bareServers = [
    "https://comet.ksimmisk497.workers.dev/",
    "https://tomp.app/"
  ];

  try {
    var custom = localStorage.getItem("comet_bare");
    if (custom && /^https?:\/\//i.test(custom)) {
      bareServers = [custom.replace(/\/?$/, "/")].concat(
        bareServers.filter(function (u) { return u.indexOf(custom.replace(/\/?$/, "/")) === -1; })
      );
    }
  } catch (e) {}

  // If Ultraviolet is loaded, use full UV config
  if (typeof Ultraviolet !== "undefined") {
    self.__uv$config = {
      prefix: join("/service/"),
      bare: bareServers[0],
      bareServers: bareServers,
      encodeUrl: Ultraviolet.codec.xor.encode,
      decodeUrl: Ultraviolet.codec.xor.decode,
      handler: join("/uv/uv.handler.js"),
      client: join("/uv/uv.client.js"),
      bundle: join("/uv/uv.bundle.js"),
      config: join("/uv/uv.config.js"),
      sw: join("/uv/uv.sw.js")
    };
  } else {
    // Minimal stub so the browser knows the preferred bare / worker
    self.__uv$config = self.__uv$config || {
      prefix: join("/service/"),
      bare: bareServers[0],
      bareServers: bareServers,
      encodeUrl: function (u) { return btoa(unescape(encodeURIComponent(u))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); },
      decodeUrl: function (u) {
        try {
          u = u.replace(/-/g, "+").replace(/_/g, "/");
          while (u.length % 4) u += "=";
          return decodeURIComponent(escape(atob(u)));
        } catch (e) { return u; }
      }
    };
  }
  self.__wpBase = base;
  self.__cometBare = bareServers[0];
})();
