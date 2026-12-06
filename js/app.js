(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const roomList = $("#roomList");
  const emptyHint = $("#emptyHint");
  const roomDialog = $("#roomDialog");
  const joinDialog = $("#joinDialog");
  const toastEl = $("#toast");
  let rooms = [];
  let activeFilter = "all";
  let pendingCode = "";

  const capacity = mode => {
    const map = {"1대1":2,"2대2":4,"3대3":6,"4대4":8,"5대5":10,"1대1대1":3,"2대2대2":6};
    return map[mode] || 2;
  };
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }
  function makeCode() {
    return Math.random().toString(36).slice(2, 8).toUpperCase();
  }
  function renderRooms() {
    roomList.replaceChildren();
    const visible = rooms.filter(r => activeFilter === "all" || r.type === activeFilter);
    emptyHint.hidden = visible.length > 0;
    visible.forEach(room => {
      const card = document.createElement("article");
      card.className = "room-card";
      const info = document.createElement("div");
      const title = document.createElement("h4");
      title.textContent = room.name;
      const meta = document.createElement("div");
      meta.className = "room-meta";
      meta.textContent = `${room.type === "ranked" ? "랭크전" : "일반전"} · ${room.mode} · 방장 ${room.host}`;
      info.append(title, meta);
      const side = document.createElement("div");
      side.className = "room-side";
      const count = document.createElement("strong");
      count.textContent = `1 / ${room.maxPlayers}명`;
      const join = document.createElement("button");
      join.className = "join-btn";
      join.textContent = "참가하기";
      join.addEventListener("click", () => openJoin(room));
      side.append(count, join);
      card.append(info, side);
      roomList.append(card);
    });
  }
  function openJoin(room) {
    $("#joinTitle").textContent = room.name;
    $("#joinInfo").textContent = `초대 코드 ${room.code} · ${room.mode} · ${room.type === "ranked" ? "랭크전" : "일반전"} — 현재 시제품에서는 실제 참가가 연결되지 않습니다.`;
    joinDialog.showModal();
  }
  function createRoom() {
    const name = $("#roomName").value.trim() || "이름 없는 작전실";
    const type = $("#roomType").value;
    const mode = $("#roomMode").value;
    if (type === "ranked" && !["1대1", "5대5"].includes(mode)) {
      toast("랭크전은 1대1 또는 5대5만 가능합니다.");
      return;
    }
    const host = $("#nickname").value.trim() || "Commander";
    const room = {name, type, mode, host, maxPlayers:capacity(mode), code:makeCode()};
    rooms.unshift(room);
    pendingCode = room.code;
    $("#inviteCode").textContent = room.code;
    renderRooms();
    roomDialog.showModal();
    $("#roomName").value = "";
  }
  $("#createRoom").addEventListener("click", createRoom);
  $("#quickCreate").addEventListener("click", () => {
    $("#roomName").focus();
    $("#roomName").scrollIntoView({behavior:"smooth", block:"center"});
  });
  $("#refreshRooms").addEventListener("click", () => {
    renderRooms();
    toast("작전실 목록을 새로고침했어요.");
  });
  document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t === tab));
    activeFilter = tab.dataset.filter;
    renderRooms();
  }));
  $("#copyCode").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pendingCode);
      toast("초대 코드를 복사했어요.");
    } catch {
      toast(`초대 코드: ${pendingCode}`);
    }
  });
  $("#profileButton").addEventListener("click", () => toast("계정 기능은 다음 개발 단계에서 연결됩니다."));
  renderRooms();
})();