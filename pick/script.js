$(function() {
  var ROWS = 8;
  var COLS = 10;
  var board = $('#board');
  var icons = ['1.jpg','2.jpg','3.jpg','4.jpg','5.jpg','6.jpg','7.jpg','8.jpg','9.jpg','10.jpg'];
  var score = 0;
  var timer = null;
  var timeLeft = 120;
  var first = null;
  var second = null;

  // Trộn mảng
  const shuffle = arr => arr.sort(() => Math.random() - 0.5);

  // 2. Tạo bảng
  function makeBoard() {
    board.empty();
    var total = ROWS * COLS;
    var pairs = Math.floor(total / 2);
    var pool = shuffle([...icons]);
    for (var i = pool.length; i < pairs; i += icons.length) {
      pool = pool.concat(icons);
    }
    pool = pool.slice(0, pairs);
    var list = shuffle(pool.concat(pool));

    var index = 0;
    for (var r = 0; r < ROWS; r++) {
      var tr = $('<tr></tr>');
      for (var c = 0; c < COLS; c++) {
        var td = $('<td></td>');
        td.attr('data-r', r);
        td.attr('data-c', c);
        var fileData = list[index]
        td.data('val', list[index]);

        var img = $('<img>').attr('src', 'images/' + fileData);
        td.append(img);

        tr.append(td);
        index++;
      }
      board.append(tr);
    }
  }

  // 3. Kiểm tra có thể nối hay không (≤ 3 đoạn)
  function canConnect(a, b) {
    var start = { r: parseInt(a.attr('data-r')), c: parseInt(a.attr('data-c')) };
    var end = { r: parseInt(b.attr('data-r')), c: parseInt(b.attr('data-c')) };

    var PR = ROWS + 2;
    var PC = COLS + 2;
    var grid = [];

    // Tạo lưới có viền
    for (var r = 0; r < PR; r++) {
      grid[r] = [];
      for (var c = 0; c < PC; c++) {
        grid[r][c] = 0;
      }
    }

    // Đánh dấu ô bị chặn
    for (var r2 = 0; r2 < ROWS; r2++) {
      for (var c2 = 0; c2 < COLS; c2++) {
        var cell = board.find('td[data-r="' + r2 + '"][data-c="' + c2 + '"]');
        if (cell.find('img').length > 0 && !cell.hasClass('removed')) {
          grid[r2 + 1][c2 + 1] = 1;
        }
      }
    }

    var s = { r: start.r + 1, c: start.c + 1 };
    var e = { r: end.r + 1, c: end.c + 1 };

    var dirs = [
      { dr: -1, dc: 0 }, // lên
      { dr: 0, dc: 1 },  // phải
      { dr: 1, dc: 0 },  // xuống
      { dr: 0, dc: -1 }  // trái
    ];

    var visited = {};
    var queue = [];
    queue.push({ r: s.r, c: s.c, dir: -1, turns: 0, path: [{ r: s.r, c: s.c }] });

    for (var qi = 0; qi < queue.length; qi++) {
      var cur = queue[qi];

      // Kiểm tra đến đích
      if (cur.r === e.r && cur.c === e.c && cur.turns <= 2) {
        var finalPath = [];
        for (var k = 0; k < cur.path.length; k++) {
          finalPath.push({ r: cur.path[k].r - 1, c: cur.path[k].c - 1 });
        }
        return finalPath;
      }

      for (var d = 0; d < 4; d++) {
        var nd = d;
        var nturns = (cur.dir === -1 || cur.dir === nd) ? cur.turns : cur.turns + 1;
        if (nturns > 2) continue;

        // đi xa dần từng ô theo hướng này (thay vì while)
        for (var step = 1; step < Math.max(PR, PC); step++) {
          var nr = cur.r + dirs[d].dr * step;
          var nc = cur.c + dirs[d].dc * step;

          // kiểm tra ranh giới
          if (nr < 0 || nc < 0 || nr >= PR || nc >= PC) break;
          if (grid[nr][nc] === 1 && !(nr === e.r && nc === e.c)) break;

          var state = nr + ',' + nc + ',' + nd + ',' + nturns;
          if (!visited[state]) {
            visited[state] = true;
            var newPath = cur.path.slice();
            newPath.push({ r: nr, c: nc });
            queue.push({ r: nr, c: nc, dir: nd, turns: nturns, path: newPath });
          }

          if (nr === e.r && nc === e.c) break;
        }
      }
    }

    return null;
  }

  // 4. Hiển thị đường nối
  function showPath(path) {
    const svg = $('#path-svg').empty();
    if (!path) return;

    var points = [];
    for (var i = 0; i < path.length; i++) {
      var node = path[i];
      var td = board.find('td[data-r="' + node.r + '"][data-c="' + node.c + '"]');
      var x, y;

      if (td.length === 0) {
        // Nếu là ô ngoài biên, tính vị trí giả lập dựa vào biên
        var firstCell = board.find('td[data-r="0"][data-c="0"]');
        var cellWidth = firstCell.outerWidth();
        var cellHeight = firstCell.outerHeight();
        var offset0 = firstCell.position();

        x = offset0.left + (node.c + 0.5) * cellWidth;
        y = offset0.top + (node.r + 0.5) * cellHeight;
      } else {
        var offset = td.position();
        x = offset.left + td.outerWidth() / 2;
        y = offset.top + td.outerHeight() / 2;
      }

      points.push(x + ',' + y);
    }

    // Tạo đường polyline
    var line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    line.setAttribute('points', points.join(' '));
    line.setAttribute('stroke', '#ffeb3b');
    line.setAttribute('stroke-width', '5');
    line.setAttribute('fill', 'none');
    svg.append(line);

    setTimeout(function() {
      $('.path').removeClass('path');
      svg.empty();
    }, 800);
  }

  // 5. Ăn cặp hợp lệ
  function removePair(a, b) {
    a.addClass('removed');
    b.addClass('removed');

    a.find('img').remove();
    b.find('img').remove();
    
    score += 10;
    $('#score').text(score);
  }

  // 6. Khi click
  function handleClick(td) {
    if (td.hasClass('removed')) return;

    if (first === null) {
      first = td;
      td.addClass('selected');
      return;
    }

    if (td.is(first)) return;

    second = td;
    td.addClass('selected');

    // Kiểm tra nối
    if (first.data('val') === second.data('val')) {
      var path = canConnect(first, second);
      if (path !== null) {
        showPath(path);
        setTimeout(function() {
          removePair(first, second);
          first.removeClass('selected');
          second.removeClass('selected');
          first = null;
          second = null;
        }, 400);
      } else {
        flashInvalid(first, second);
      }
    } else {
      flashInvalid(first, second);
    }
  }

  // 7. Hiệu ứng chọn sai
  function flashInvalid(a, b) {
    a.addClass('invalid');
    b.addClass('invalid');
    setTimeout(function() {
      a.removeClass('invalid selected');
      b.removeClass('invalid selected');
      first = null;
      second = null;
    }, 400);
  }

  // 8. Bắt đầu game
  function start() {
    makeBoard();
    score = 0;
    $('#score').text(score);
    timeLeft = 120;
    $('#timer').text(timeLeft);
    if (timer) clearInterval(timer);

    timer = setInterval(function() {
      timeLeft--;
      $('#timer').text(timeLeft);
      if (timeLeft <= 0) {
        clearInterval(timer);
        alert('Hết thời gian! Điểm: ' + score);
      }
    }, 1000);
  }

  // 9. Gán sự kiện
  board.on('click', 'td', function() {
    handleClick($(this));
  });

  $('#startBtn').on('click', start);
  $('#restartBtn').on('click', start);

  makeBoard();
});
