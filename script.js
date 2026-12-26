// 坐标是球场宽、高的百分比。每行按球衣号码 1 至 11 排列。
const formations = {
  '4-3-3': [[50,90],[85,69],[15,69],[37,74],[63,74],[50,56],[84,22],[29,41],[50,15],[71,41],[16,22]],
  '4-4-2': [[50,90],[85,69],[15,69],[37,74],[63,74],[38,48],[85,42],[62,48],[37,18],[63,18],[15,42]],
  '3-5-2': [[50,90],[78,72],[22,72],[50,75],[50,55],[32,43],[88,40],[68,43],[37,18],[63,18],[12,40]]
};

const pitch = document.querySelector('#pitch');
const presets = document.querySelectorAll('.presets button');
let current = '4-3-3';

function position(player, x, y) {
  player.style.left = x + '%';
  player.style.top = y + '%';
}

function createPlayer(number) {
  const player = document.createElement('button');
  player.className = 'player';
  player.dataset.number = number;
  player.setAttribute('aria-label', number + ' 号' + (number === 1 ? '守门员' : '球员'));
  pitch.append(player);

  function move(x, y) {
    position(player, Math.min(91, Math.max(9, x)), Math.min(93, Math.max(7, y)));
  }

  let drag;
  player.onpointerdown = event => {
    if (event.button !== 0 || drag) return;
    const rect = player.getBoundingClientRect();
    drag = {
      id: event.pointerId,
      dx: event.clientX - rect.left - rect.width / 2,
      dy: event.clientY - rect.top - rect.height / 2
    };
    player.setPointerCapture(event.pointerId);
    player.classList.add('drag');
  };
  player.onpointermove = event => {
    if (drag?.id !== event.pointerId) return;
    const field = pitch.getBoundingClientRect();
    move(100 * (event.clientX - field.left - drag.dx) / field.width,
         100 * (event.clientY - field.top - drag.dy) / field.height);
  };
  player.onlostpointercapture = () => {
    drag = null;
    player.classList.remove('drag');
  };
  player.onkeydown = event => {
    const delta = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[event.key];
    if (!delta) return;
    event.preventDefault();
    move(parseFloat(player.style.left) + delta[0], parseFloat(player.style.top) + delta[1]);
  };
  return player;
}

const players = Array.from({length: 11}, (_, i) => createPlayer(i + 1));

function applyFormation(name) {
  current = name;
  presets.forEach(button => button.setAttribute('aria-pressed', button.textContent === name));
  players.forEach((player, i) => position(player, ...formations[name][i]));
}

// 快速拖动后，部分浏览器会忽略紧随其后的合成点击。
function bindControl(button, action) {
  button.onpointerup = event => {
    if (event.pointerType === 'touch' && button.contains(document.elementFromPoint(event.clientX, event.clientY))) {
      action();
    }
  };
  button.onclick = event => {
    if (event.pointerType !== 'touch') action();
  };
}

presets.forEach(button => bindControl(button, () => applyFormation(button.textContent)));
bindControl(document.querySelector('#reset'), () => applyFormation(current));
applyFormation(current);
