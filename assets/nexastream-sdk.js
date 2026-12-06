/* NexaStream JavaScript SDK — nexastream-sdk.js
 * Works against the real NexaStream data sources:
 *  - the live backend feed at https://mesh-brasil-backend.rork.app (public, read-only)
 *  - the NexaStream web app itself, when this file is loaded on a page where the
 *    app is running (window.NexaAPI is provided by the app: local videos, channels,
 *    search and the local revenue/wallet helpers).
 * No method invents data: if a source is unreachable the promise rejects, and if
 * the in-app bridge is absent the method says so instead of faking a result.
 */
(function (global) {
  'use strict';

  var BACKEND = 'https://mesh-brasil-backend.rork.app';
  var SITE = 'https://nexastream.org/';

  function appApi() { return global.NexaAPI || null; }

  function backendFeed(kind) {
    var path = kind === 'short' ? '/v1/feed?kind=short' : '/v1/feed';
    return fetch(BACKEND + path).then(function (r) {
      if (!r.ok) throw new Error('NexaStream backend answered HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      var items = Array.isArray(j) ? j : (j.videos || j.items || j.feed || j.data || []);
      return items.map(function (item) {
        var ch = item.channel || {};
        return {
          id: 'bk_' + (item.id || item.videoId || item._id || ''),
          title: item.title || 'Untitled',
          channelName: ch.name || item.channelName || 'NexaStream',
          category: item.category || 'Entertainment',
          isShort: kind === 'short',
          views: item.views || 0,
          url: item.videoUrl || null,
          thumbUrl: item.thumbUrl || null,
          source: 'backend'
        };
      });
    });
  }

  var NexaStream = {
    version: '1.0.0',
    backend: BACKEND,

    /* feed(kind) -> Promise<Video[]> — live backend feed ('long' | 'short'),
       merged with this device's local videos when the app bridge is present. */
    feed: function (kind) {
      kind = kind === 'short' ? 'short' : 'long';
      var api = appApi();
      if (api && api.feed) return api.feed(kind);
      return backendFeed(kind);
    },

    /* search(query) -> Promise<Video[]> — searches local app data when the
       bridge is present, otherwise the live backend feed. */
    search: function (query) {
      var api = appApi();
      if (api && api.search) return api.search(query);
      var q = String(query || '').toLowerCase();
      return backendFeed('long').then(function (list) {
        return list.filter(function (v) {
          return v.title.toLowerCase().indexOf(q) >= 0 || v.channelName.toLowerCase().indexOf(q) >= 0;
        });
      });
    },

    /* videos() / channels() -> the app's real local data (bridge required). */
    videos: function () {
      var api = appApi();
      if (api && api.videos) return api.videos();
      return backendFeed('long');
    },
    channels: function () {
      var api = appApi();
      if (api && api.channels) return api.channels();
      return Promise.reject(new Error('Channels are local app data: load this SDK inside the NexaStream app (window.NexaAPI) to read them. No channel list is faked.'));
    },

    /* upload(file, {title, category, isShort}) -> Promise<{sha256, cid, chunks}>
       Hashes the file chunk by chunk (1 MB) with SHA-256 and derives its real
       CIDv1 in this browser. Inside the app, the bridge also stores the video
       so it appears in the feed; standalone, the returned content address is
       the deliverable and nothing is claimed to be published. */
    upload: function (file, meta) {
      var api = appApi();
      if (api && api.uploadLocal) return api.uploadLocal(file, meta || {});
      if (!file || typeof file.slice !== 'function') return Promise.reject(new Error('upload(file) needs a File or Blob.'));
      var CHUNK = 1024 * 1024;
      var chunks = Math.max(1, Math.ceil(file.size / CHUNK));
      var chain = Promise.resolve(new Uint8Array(0));
      var digests = [];
      var i = 0;
      function next(acc) {
        if (i >= chunks) return acc;
        var part = file.slice(i * CHUNK, (i + 1) * CHUNK);
        i++;
        return part.arrayBuffer().then(function (buf) {
          return crypto.subtle.digest('SHA-256', buf).then(function (h) {
            var d = new Uint8Array(h);
            digests.push(d);
            var merged = new Uint8Array(acc.length + buf.byteLength);
            merged.set(acc, 0); merged.set(new Uint8Array(buf), acc.length);
            return next(merged);
          });
        });
      }
      return next(new Uint8Array(0)).then(function (all) {
        return crypto.subtle.digest('SHA-256', all).then(function (h) {
          var digest = new Uint8Array(h);
          var hex = Array.from(digest).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
          /* CIDv1 raw + sha2-256 multihash, base32 */
          var bytes = new Uint8Array(4 + digest.length);
          bytes[0] = 1; bytes[1] = 0x55; bytes[2] = 0x12; bytes[3] = 0x20; bytes.set(digest, 4);
          var alpha = 'abcdefghijklmnopqrstuvwxyz234567', bits = 0, val = 0, cid = 'b';
          for (var k = 0; k < bytes.length; k++) { val = (val << 8) | bytes[k]; bits += 8; while (bits >= 5) { cid += alpha[(val >>> (bits - 5)) & 31]; bits -= 5; } }
          if (bits > 0) cid += alpha[(val << (5 - bits)) & 31];
          return { sha256: hex, cid: cid, chunks: digests.length, sizeBytes: file.size, published: false, note: 'Hashed locally. To publish, run inside the NexaStream app or use its Upload view.' };
        });
      });
    },

    /* tip(toAddress, amountEth) -> Promise<txHash> — a real ETH transfer via the
       visitor's injected wallet (MetaMask etc.). Rejects when no wallet exists. */
    tip: function (toAddress, amountEth) {
      if (!global.ethereum || !global.ethereum.request) return Promise.reject(new Error('No injected wallet (e.g. MetaMask) found in this browser.'));
      if (!/^0x[0-9a-fA-F]{40}$/.test(String(toAddress || ''))) return Promise.reject(new Error('Invalid destination address.'));
      var amount = Number(amountEth);
      if (!amount || amount <= 0) return Promise.reject(new Error('Amount must be a positive number of ETH.'));
      var wei = BigInt(Math.round(amount * 1e18));
      return global.ethereum.request({ method: 'eth_requestAccounts' }).then(function (accts) {
        return global.ethereum.request({ method: 'eth_sendTransaction', params: [{ from: accts[0], to: toAddress, value: '0x' + wei.toString(16) }] });
      });
    },

    /* embed(videoId, {width, height}) -> iframe HTML string for the real
       embeddable player at nexastream.org/?embed=<id>. */
    embed: function (videoId, opts) {
      opts = opts || {};
      var w = opts.width || 640, h = opts.height || 360;
      return '<iframe src="' + SITE + '?embed=' + encodeURIComponent(videoId) + '" width="' + w + '" height="' + h + '" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="NexaStream video"></iframe>';
    },

    /* oembed(videoId) -> the real oEmbed JSON object for a video. */
    oembed: function (videoId) {
      var api = appApi();
      if (api && api.oembed) return api.oembed(videoId);
      return Promise.reject(new Error('oEmbed needs the video metadata: load this SDK inside the NexaStream app, or open ' + SITE + '?oembed=' + encodeURIComponent(SITE + '?v=' + videoId) + ' in the app.'));
    }
  };

  global.NexaStream = NexaStream;
  if (typeof module !== 'undefined' && module.exports) module.exports = NexaStream;
})(typeof window !== 'undefined' ? window : this);
