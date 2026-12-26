/* ============================================================================
 * Grand Trunk '97 — vendor/multiplayer.js
 * Peer-to-peer multiplayer lobby & live race sync via WebRTC (PeerJS).
 * Works directly on static hosting (GitHub Pages) & localhost with ZERO backend!
 *
 * Flow:
 *  - Host calls createLobby() -> Peer ID "gt97-room-<code>"
 *  - Invite link: "<origin><path>?lobby=<code>"
 *  - Friend opens link (or enters code) -> joinLobby(code) -> DataChannel to Host
 *  - Host relays lobby roster + track/laps/bots settings + synchronized Start Race
 *  - During race, peers broadcast lightweight state ~18 Hz (host relays to all)
 *  - Remote peers appear directly inside race.rivals with smooth 60 fps lerp!
 * ============================================================================ */
(function () {
  'use strict';

  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const PEER_PREFIX = 'gt97-room-';
  const MAX_PLAYERS = 6;
  const SEND_INTERVAL_MS = 55; // ~18 Hz state sync

  const S = {
    peer: null,
    role: null,        // 'host' | 'guest' | null
    code: '',
    status: 'idle',    // 'idle' | 'connecting' | 'lobby' | 'racing' | 'error'
    errorMsg: '',
    myId: '',
    myName: loadName(),
    myCarId: 'mehran',
    myColor: 0,
    myReady: false,
    // Lobby config (host-authoritative)
    stageIdx: 0,
    laps: 2,
    fillBots: true,
    // Map<peerId, playerInfo>
    players: new Map(),
    // Connections: host keeps Map<peerId, DataConnection>; guest keeps hostConn
    conns: new Map(),
    hostConn: null,
    // Latest remote race states: Map<peerId, stateSnapshot>
    remoteStates: new Map(),
    lastSendAt: 0,
    inRace: false,
    callbacks: {
      onUpdate: null,
      onStartRace: null,
      onToast: null
    }
  };

  function loadName() {
    try {
      const saved = localStorage.getItem('gt97_mp_name');
      if (saved && saved.trim()) return saved.trim().slice(0, 18);
    } catch (_) {}
    return 'Driver ' + String(Math.floor(10 + Math.random() * 89));
  }

  function saveName(name) {
    const clean = String(name || '').trim().slice(0, 18) || S.myName;
    S.myName = clean;
    try { localStorage.setItem('gt97_mp_name', clean); } catch (_) {}
    if (S.players.has(S.myId)) {
      S.players.get(S.myId).name = clean;
      syncRoster();
    }
    emit();
    return clean;
  }

  function makeCode() {
    let out = '';
    for (let i = 0; i < 4; i++) {
      out += CODE_CHARS[(Math.random() * CODE_CHARS.length) | 0];
    }
    return out;
  }

  function normalizeCode(raw) {
    return String(raw || '').toUpperCase().replace(/^GT97-?/i, '').replace(/[^A-Z0-9]/g, '').slice(0, 6);
  }

  function getInviteLink(code) {
    const c = code || S.code;
    if (!c) return '';
    try {
      const url = new URL(window.location.href);
      url.search = '';
      url.hash = '';
      url.searchParams.set('lobby', 'GT97-' + c);
      return url.toString();
    } catch (_) {
      return window.location.origin + window.location.pathname + '?lobby=GT97-' + c;
    }
  }

  function getUrlLobbyCode() {
    try {
      const p = new URLSearchParams(window.location.search);
      const raw = p.get('lobby');
      if (!raw) return '';
      const norm = normalizeCode(raw);
      return norm.length >= 3 ? norm : '';
    } catch (_) {
      return '';
    }
  }

  function toast(msg) {
    if (S.callbacks.onToast) S.callbacks.onToast(msg);
  }

  function emit() {
    if (S.callbacks.onUpdate) S.callbacks.onUpdate(getSnapshot());
  }

  function getPlayersArray() {
    return Array.from(S.players.values()).sort((a, b) => {
      if (a.isHost && !b.isHost) return -1;
      if (!a.isHost && b.isHost) return 1;
      return (a.joinedAt || 0) - (b.joinedAt || 0);
    });
  }

  function getSnapshot() {
    return {
      role: S.role,
      code: S.code,
      displayCode: S.code ? 'GT97-' + S.code : '',
      inviteLink: getInviteLink(),
      status: S.status,
      errorMsg: S.errorMsg,
      myId: S.myId,
      myName: S.myName,
      myCarId: S.myCarId,
      myColor: S.myColor,
      myReady: S.myReady,
      stageIdx: S.stageIdx,
      laps: S.laps,
      fillBots: S.fillBots,
      inRace: S.inRace,
      players: getPlayersArray()
    };
  }

  function ensurePeerLib() {
    if (typeof window.Peer !== 'function') {
      S.status = 'error';
      S.errorMsg = 'Multiplayer library unavailable (PeerJS failed to load).';
      emit();
      return false;
    }
    return true;
  }

  function destroyPeer() {
    for (const c of S.conns.values()) {
      try { c.close(); } catch (_) {}
    }
    S.conns.clear();
    if (S.hostConn) {
      try { S.hostConn.close(); } catch (_) {}
      S.hostConn = null;
    }
    if (S.peer) {
      try { S.peer.destroy(); } catch (_) {}
      S.peer = null;
    }
    S.players.clear();
    S.remoteStates.clear();
    S.role = null;
    S.code = '';
    S.myId = '';
    S.myReady = false;
    S.inRace = false;
    S.errorMsg = '';
    S.status = 'idle';
  }

  function sendTo(conn, msg) {
    if (conn && conn.open) {
      try { conn.send(msg); } catch (_) {}
    }
  }

  function broadcast(msg, excludeId) {
    if (S.role === 'host') {
      for (const [id, conn] of S.conns.entries()) {
        if (id !== excludeId) sendTo(conn, msg);
      }
    } else if (S.hostConn) {
      sendTo(S.hostConn, msg);
    }
  }

  function syncRoster() {
    if (S.role === 'host') {
      broadcast({
        type: 'lobby',
        stageIdx: S.stageIdx,
        laps: S.laps,
        fillBots: S.fillBots,
        players: getPlayersArray()
      });
    } else if (S.role === 'guest' && S.hostConn && S.hostConn.open) {
      sendTo(S.hostConn, {
        type: 'profile',
        id: S.myId,
        name: S.myName,
        carId: S.myCarId,
        color: S.myColor,
        ready: S.myReady
      });
    }
  }

  function handleMessage(senderId, msg) {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'hello' && S.role === 'host') {
      if (S.players.size >= MAX_PLAYERS && !S.players.has(senderId)) {
        const c = S.conns.get(senderId);
        sendTo(c, { type: 'full' });
        try { if (c) c.close(); } catch (_) {}
        return;
      }
      S.players.set(senderId, {
        id: senderId,
        name: String(msg.name || 'Friend').slice(0, 18),
        carId: String(msg.carId || 'mehran'),
        color: Number(msg.color) || 0,
        ready: !!msg.ready,
        isHost: false,
        joinedAt: Date.now()
      });
      toast(`${S.players.get(senderId).name} joined the lobby!`);
      syncRoster();
      emit();
      return;
    }

    if (msg.type === 'profile' && S.role === 'host') {
      const p = S.players.get(senderId);
      if (p) {
        p.name = String(msg.name || p.name).slice(0, 18);
        p.carId = String(msg.carId || p.carId);
        p.color = Number(msg.color) || 0;
        p.ready = !!msg.ready;
        syncRoster();
        emit();
      }
      return;
    }

    if (msg.type === 'lobby' && S.role === 'guest') {
      S.stageIdx = Number(msg.stageIdx) || 0;
      S.laps = Number(msg.laps) || 2;
      S.fillBots = !!msg.fillBots;
      S.players.clear();
      if (Array.isArray(msg.players)) {
        for (const p of msg.players) S.players.set(p.id, p);
      }
      S.status = S.inRace ? 'racing' : 'lobby';
      emit();
      return;
    }

    if (msg.type === 'full') {
      S.status = 'error';
      S.errorMsg = 'This lobby is full (max 6 players).';
      emit();
      return;
    }

    if (msg.type === 'start') {
      S.stageIdx = Number(msg.stageIdx) || 0;
      S.laps = Number(msg.laps) || 2;
      S.fillBots = !!msg.fillBots;
      if (Array.isArray(msg.players)) {
        S.players.clear();
        for (const p of msg.players) S.players.set(p.id, p);
      }
      S.remoteStates.clear();
      S.inRace = true;
      S.status = 'racing';
      emit();
      if (S.callbacks.onStartRace) {
        S.callbacks.onStartRace({
          stageIdx: S.stageIdx,
          laps: S.laps,
          fillBots: S.fillBots,
          players: getPlayersArray(),
          myId: S.myId
        });
      }
      return;
    }

    if (msg.type === 'state') {
      const pid = msg.id || senderId;
      if (pid && pid !== S.myId) {
        S.remoteStates.set(pid, {
          z: Number(msg.z) || 0,
          x: Number(msg.x) || 0,
          speed: Number(msg.speed) || 0,
          lap: Number(msg.lap) || 0,
          steer: Number(msg.steer) || 0,
          drift: Number(msg.drift) || 0,
          braking: !!msg.braking,
          finished: !!msg.finished,
          finishTime: msg.finishTime == null ? null : Number(msg.finishTime),
          eliminated: !!msg.eliminated,
          at: performance.now()
        });
        // Host relays each guest's state to all other peers
        if (S.role === 'host') broadcast(msg, pid);
      }
      return;
    }

    if (msg.type === 'leave') {
      const pid = msg.id || senderId;
      const gone = S.players.get(pid);
      S.players.delete(pid);
      S.remoteStates.delete(pid);
      S.conns.delete(pid);
      if (gone) toast(`${gone.name} left the lobby.`);
      if (S.role === 'host') syncRoster();
      emit();
      return;
    }
  }

  function createLobby(carId, colorIdx, stageIdx, laps) {
    if (!ensurePeerLib()) return;
    destroyPeer();
    const code = makeCode();
    S.role = 'host';
    S.code = code;
    S.status = 'connecting';
    S.myCarId = String(carId || S.myCarId);
    S.myColor = Number(colorIdx) || 0;
    S.stageIdx = Number(stageIdx) || 0;
    S.laps = Number(laps) || 2;
    S.myReady = true;
    emit();

    const peer = new window.Peer(PEER_PREFIX + code, { debug: 0 });
    S.peer = peer;

    peer.on('open', id => {
      S.myId = id;
      S.status = 'lobby';
      S.errorMsg = '';
      S.players.set(id, {
        id,
        name: S.myName,
        carId: S.myCarId,
        color: S.myColor,
        ready: true,
        isHost: true,
        joinedAt: Date.now()
      });
      toast(`Lobby GT97-${code} ready! Share the invite link.`);
      emit();
    });

    peer.on('connection', conn => {
      const cid = conn.peer;
      S.conns.set(cid, conn);
      conn.on('data', data => handleMessage(cid, data));
      conn.on('close', () => {
        const gone = S.players.get(cid);
        S.conns.delete(cid);
        S.players.delete(cid);
        S.remoteStates.delete(cid);
        if (gone) toast(`${gone.name} disconnected.`);
        syncRoster();
        emit();
      });
      conn.on('error', () => {});
    });

    peer.on('error', err => {
      if (err && err.type === 'unavailable-id') {
        S._idRetries = (S._idRetries || 0) + 1;
        if (S._idRetries <= 6) {
          createLobby(S.myCarId, S.myColor, S.stageIdx, S.laps);
          return;
        }
        S._idRetries = 0;
      }
      S.status = 'error';
      S.errorMsg = (err && err.message) ? err.message : 'Could not connect to matchmaking server.';
      emit();
    });
  }

  function joinLobby(rawCode, carId, colorIdx) {
    if (!ensurePeerLib()) return;
    const code = normalizeCode(rawCode);
    if (code.length < 3) {
      S.status = 'error';
      S.errorMsg = 'Enter a valid room code (e.g. GT97-AB12).';
      emit();
      return;
    }
    destroyPeer();
    S.role = 'guest';
    S.code = code;
    S.status = 'connecting';
    S.myCarId = String(carId || S.myCarId);
    S.myColor = Number(colorIdx) || 0;
    S.myReady = true;
    emit();

    const peer = new window.Peer({ debug: 0 });
    S.peer = peer;

    peer.on('open', id => {
      S.myId = id;
      const conn = peer.connect(PEER_PREFIX + code, { reliable: true });
      S.hostConn = conn;

      conn.on('open', () => {
        S.status = 'lobby';
        S.errorMsg = '';
        sendTo(conn, {
          type: 'hello',
          id,
          name: S.myName,
          carId: S.myCarId,
          color: S.myColor,
          ready: S.myReady
        });
        toast(`Connected to lobby GT97-${code}!`);
        emit();
      });

      conn.on('data', data => handleMessage(conn.peer, data));
      conn.on('close', () => {
        if (S.status !== 'idle') {
          const wasRacing = S.inRace;
          S.status = 'error';
          S.errorMsg = 'Host closed the lobby.';
          S.inRace = false;
          if (wasRacing && typeof toast === 'function') toast('Host disconnected — lobby closed.');
          emit();
        }
      });
      conn.on('error', () => {
        S.status = 'error';
        S.errorMsg = `Could not reach lobby GT97-${code}.`;
        emit();
      });
    });

    peer.on('error', err => {
      S.status = 'error';
      S.errorMsg = (err && err.type === 'peer-unavailable')
        ? `Lobby GT97-${code} was not found or has ended.`
        : ((err && err.message) || 'Connection error.');
      emit();
    });
  }

  function leaveLobby() {
    if (S.peer && S.myId) {
      broadcast({ type: 'leave', id: S.myId });
    }
    destroyPeer();
    emit();
  }

  function setCar(carId, colorIdx) {
    S.myCarId = String(carId || S.myCarId);
    S.myColor = Number(colorIdx) || 0;
    if (S.players.has(S.myId)) {
      const me = S.players.get(S.myId);
      me.carId = S.myCarId;
      me.color = S.myColor;
      syncRoster();
    }
    emit();
  }

  function setStage(stageIdx) {
    if (S.role !== 'host') return;
    S.stageIdx = Number(stageIdx) || 0;
    syncRoster();
    emit();
  }

  function setLaps(laps) {
    if (S.role !== 'host') return;
    S.laps = Math.max(1, Math.min(5, Number(laps) || 2));
    syncRoster();
    emit();
  }

  function setFillBots(on) {
    if (S.role !== 'host') return;
    S.fillBots = !!on;
    syncRoster();
    emit();
  }

  function toggleReady() {
    if (S.role !== 'guest') return;
    S.myReady = !S.myReady;
    if (S.players.has(S.myId)) {
      S.players.get(S.myId).ready = S.myReady;
      syncRoster();
    }
    emit();
  }

  function startMatch() {
    if (S.role !== 'host') return false;
    const players = getPlayersArray();
    S.remoteStates.clear();
    S.inRace = true;
    S.status = 'racing';
    const payload = {
      type: 'start',
      stageIdx: S.stageIdx,
      laps: S.laps,
      fillBots: S.fillBots,
      players
    };
    broadcast(payload);
    emit();
    if (S.callbacks.onStartRace) {
      S.callbacks.onStartRace({
        stageIdx: S.stageIdx,
        laps: S.laps,
        fillBots: S.fillBots,
        players,
        myId: S.myId
      });
    }
    return true;
  }

  function endMatch() {
    S.inRace = false;
    if (S.role && S.peer) S.status = 'lobby';
    emit();
  }

  function sendRaceState(p, force) {
    if ((!S.inRace && !force) || !S.role || !p) return;
    const now = performance.now();
    if (!force && now - S.lastSendAt < SEND_INTERVAL_MS && !p.finished) return;
    S.lastSendAt = now;
    broadcast({
      type: 'state',
      id: S.myId,
      z: Math.round((p.z || 0) * 10) / 10,
      x: Math.round((p.x || 0) * 1000) / 1000,
      speed: Math.round((p.speed || 0) * 10) / 10,
      lap: p.lap | 0,
      steer: Math.round((p.steer || 0) * 100) / 100,
      drift: Math.round((p.drift || 0) * 100) / 100,
      braking: !!p.braking,
      finished: !!p.finished,
      finishTime: p.finishTime == null ? null : Math.round(p.finishTime * 1000) / 1000,
      eliminated: !!p.eliminated
    });
  }

  function getRemoteState(peerId) {
    return S.remoteStates.get(peerId) || null;
  }

  function getRemotePlayers() {
    return getPlayersArray().filter(p => p.id !== S.myId);
  }

  function isActive() {
    return !!S.role && S.status === 'racing' && S.inRace;
  }

  function isConnected() {
    return !!S.role && (S.status === 'lobby' || S.status === 'racing');
  }

  window.NFSMultiplayer = {
    configure(cbs) { Object.assign(S.callbacks, cbs || {}); },
    getSnapshot,
    getUrlLobbyCode,
    getInviteLink,
    saveName,
    createLobby,
    joinLobby,
    leaveLobby,
    setCar,
    setStage,
    setLaps,
    setFillBots,
    toggleReady,
    startMatch,
    endMatch,
    sendRaceState,
    getRemoteState,
    getRemotePlayers,
    isActive,
    isConnected,
    MAX_PLAYERS
  };
})();
