$(function () {
  const rows = 18, cols = 10, nextRows = 4, nextCols = 4;
  let currentBlock, nextBlock;
  let currentPos = {r: 0, c: 4};
  let isGameOver = false, isPaused = false, point = 0;
  let gameInterval;
  let board = [];

  const shapes = [
      [{r: 0, c: 0}, {r: 1, c: 0}, {r: 2, c: 0}, {r: 3, c: 0}], // I
      [{r: 0, c: 0}, {r: 1, c: 0}, {r: 0, c: 1}, {r: 1, c: 1}], // O
      [{r: 0, c: 0}, {r: 1, c: 0}, {r: 2, c: 0}, {r: 2, c: 1}], // L
      [{r: 0, c: 1}, {r: 1, c: 1}, {r: 2, c: 1}, {r: 2, c: 0}], // J
      [{r: 0, c: 0}, {r: 0, c: 1}, {r: 1, c: 1}, {r: 1, c: 2}], // S
      [{r: 0, c: 1}, {r: 0, c: 2}, {r: 1, c: 0}, {r: 1, c: 1}]  // Z
  ];

  // Vẽ bảng chơi
  function drawTable() {
      $("#table").empty();
      board = [];
      for (let i = 0; i < rows; i++) {
          const row = $("<tr>");
          const arr = [];
          for (let j = 0; j < cols; j++) {
              const col = $("<td>").attr("id", `${i}-${j}`);
              row.append(col);
              arr.push(0);
          }
          $("#table").append(row);
          board.push(arr);
      }
  }

  // Vẽ bảng khối tiếp theo
  function drawNextTable() {
      $("#nextTable").empty();
      for (let i = 0; i < nextRows; i++) {
          const row = $("<tr>");
          for (let j = 0; j < nextCols; j++) {
              const col = $("<td>").attr("id", `n-${i}-${j}`);
              row.append(col);
          }
          $("#nextTable").append(row);
      }
  }

  // Vẽ khối tiếp theo
  function drawNextBlock() {
      nextBlock.forEach(nb => {
          const row = nb.r, col = nb.c;
          if (row >= 0 && row < nextRows && col >= 0 && col < nextCols) {
              $(`#n-${row}-${col}`).addClass("nextBlock");
          }
      });
  }

  // Vẽ khối hiện tại
  function drawCurrentBlock() {
      currentBlock.forEach(b => {
          const row = currentPos.r + b.r, col = currentPos.c + b.c;
          $(`#${row}-${col}`).addClass("block");
      });
  }

  // Xoá khối hiện tại
  function clearCurrentBlock() {
      currentBlock.forEach(b => {
          const row = currentPos.r + b.r, col = currentPos.c + b.c;
          $(`#${row}-${col}`).removeClass("block");
      });
  }

  // Kiểm tra có thể đặt khối ở vị trí pos không
  function canPlace(block, pos) {
      return block.every(b => {
          const row = pos.r + b.r, col = pos.c + b.c;
          return row >= 0 && row < rows && col >= 0 && col < cols && board[row][col] === 0;
      });
  }

  // Tạo khối mới
  function spawnBlock() {
      currentBlock = nextBlock ? JSON.parse(JSON.stringify(nextBlock)) : randomShape();
      nextBlock = randomShape();

      drawNextTable();
      drawNextBlock();

      currentPos = {r: 0, c: 4};

      if (!canPlace(currentBlock, currentPos)) {
          isGameOver = true;
          clearInterval(gameInterval);
          gameInterval = null;
          alert("Game Over!");
          return;
      }

      drawCurrentBlock();
  }

  // Di chuyển khối xuống
  function moveDown() {
      if (isPaused || isGameOver) return;
      const newPos = {r: currentPos.r + 1, c: currentPos.c};
      if (canPlace(currentBlock, newPos)) {
          clearCurrentBlock();
          currentPos = newPos;
          drawCurrentBlock();
      } else {
          currentBlock.forEach(b => {
              const r = currentPos.r + b.r, c = currentPos.c + b.c;
              board[r][c] = 1;
          });
          checkFullLines();
          spawnBlock();
      }
  }

  // Xoay khối
  function rotateBlock() {
      const pivot = currentBlock[0];
      const rotated = []
      currentBlock.forEach(b => {
          const r = pivot.r + (b.c - pivot.c);
          const c = pivot.c - (b.r - pivot.r);
          rotated.push({r: r, c: c});
      })
      if (canPlace(rotated, currentPos)) {
          clearCurrentBlock();
          currentBlock = rotated;
          drawCurrentBlock();
      }
  }

  // Di chuyển sang trái
  function moveLeft() {
      if (isPaused) return;
      const newPos = {r: currentPos.r, c: currentPos.c - 1};
      if (canPlace(currentBlock, newPos)) {
          clearCurrentBlock();
          currentPos = newPos;
          drawCurrentBlock();
      }
  }

  // Di chuyển sang phải
  function moveRight() {
      if (isPaused) return;
      const newPos = {r: currentPos.r, c: currentPos.c + 1};
      if (canPlace(currentBlock, newPos)) {
          clearCurrentBlock();
          currentPos = newPos;
          drawCurrentBlock();
      }
  }

  // Xử lý di chuyển khối
  function moveBlock(){
      document.addEventListener("keydown", e => {
          switch (e.keyCode) {
              case 37: moveLeft(); break;
              case 39: moveRight(); break;
              case 40: moveDown(); break;
              case 38: rotateBlock(); break;
          }
      });
  }

  // Kiểm tra và xoá dòng đầy
  function checkFullLines(){
      let clearLines = 0;
      for (let i = 0; i < rows; i++) {
          if (board[i].every(e => e === 1)){
              clearLines++;
              for (let j = 0; j < cols; j++) {
                  board[i][j] = 0;
                  $(`#${i}-${j}`).removeClass("block");
              }
              for (let k = i - 1; k >= 0; k--) {
                  for (let j = 0; j < cols; j++) {
                      if (board[k][j] === 1) {
                          board[k + 1][j] = 1;
                          $(`#${k + 1}-${j}`).addClass("block");
                          board[k][j] = 0;
                          $(`#${k}-${j}`).removeClass("block");
                      }
                  }
              }
          }

      }

      if (clearLines === 1) point += 10;
      else if (clearLines === 2) point += 30;
      else if (clearLines === 3) point += 50;
      else if (clearLines > 4) point += 100;
      $("#score").text("Score: " + point);
  }

  // toggle trạng thái tạm dừng
  function togglePause() {
      if (isGameOver) return;

      isPaused = !isPaused;
      $("#btnPause").text(isPaused ? "Play" : "Pause");

      if (!isPaused) {
          // nếu đang play thì bắt đầu rơi
          if (!gameInterval) {
              gameInterval = setInterval(moveDown, 500);
          }
      } else {
          // nếu đang pause thì dừng
          clearInterval(gameInterval);
          gameInterval = null;
      }
  }

  //Tạm dừng game
  function pauseGame(){
      $("#btnPause").on("click", togglePause);
  }

  //Khởi động lại game khi bấm nút Restart
  function restartGame() {
      clearInterval(gameInterval);
      gameInterval = null;
      isPaused = true;     
      isGameOver = false;
      point = 0;
      $("#score").text("Score: " + point);

      // Làm lại bảng + khối mới
      drawTable();
      drawNextTable();
      nextBlock = randomShape();
      drawNextBlock();
      spawnBlock();

      // Dừng rơi, chỉ hiện khối
      $("#btnPause").text("Play");
  }

  //Tạo hình ngẫu nhiên
  function randomShape() {
      const idx = Math.floor(Math.random() * shapes.length);
      return JSON.parse(JSON.stringify(shapes[idx]));
  }

  function init() {
      drawTable();
      drawNextTable();
      nextBlock = randomShape();
      drawNextBlock();
      spawnBlock();
      isPaused = true;
      $("#btnPause").text("Play");
  }

  $(document).ready(function () {
      init()
      moveBlock()
      pauseGame();
      $("#btnRestart").on("click", restartGame);
  })
});
