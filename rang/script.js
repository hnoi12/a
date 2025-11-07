$(function(){
  var ROWS = 20;
  var COLS = 20;

  // Game state
  var board = $('#board');
  var timer = null;
  var direction = 'right';
  var nextDirection = direction;
  var snake = [];// array of {r,c}
  var food = null;
  var walls = [];
  var score = 0;
  var running = false;

  // Tạo bảng chơi
  function makeBoard(){
    board.empty();
    for(var r=0;r<ROWS;r++){
      var tr = $('<tr></tr>');
      for(var c=0;c<COLS;c++){
        tr.append('<td data-r="'+r+'" data-c="'+c+'"></td>');
      }
      board.append(tr);
    }
  }

  // Lấy ô tại vị trí pos
  function cellAt(pos){
    return board.find('td[data-r="'+pos.r+'"][data-c="'+pos.c+'"]');
  }

  // Đặt con rắn vào giữa bảng
  function placeSnake(){
    snake = [];
    var sr = Math.floor(ROWS/2);
    var sc = Math.floor(COLS/2)-1;
    snake.push({r:sr,c:sc});
    snake.push({r:sr,c:sc+1});
    snake.push({r:sr,c:sc+2});  
    render();
  }

  // Đặt thức ăn ngẫu nhiên trên bảng
  function placeFood(){
    var free = [];
    board.find('td').not('.snake').each(function(){
      free.push({r:parseInt($(this).attr('data-r')),c:parseInt($(this).attr('data-c'))});
    });
    if(free.length===0) return null;
    var p = free[Math.floor(Math.random()*free.length)];
    food = p;
    cellAt(food).addClass('food');
  }

  // Đặt tường ngẫu nhiên trên bảng
  function placeWalls() {
    walls = [];
    for (var i = 0; i < 10; i++) {
      var r = Math.floor(Math.random()*ROWS), c = Math.floor(Math.random()*COLS);
      var cell = cellAt({r,c});
      if (!cell.hasClass('snake') && !cell.hasClass('food')) {
        walls.push({r,c});
        cell.addClass('wall');
      }
    }
  }

  // Vẽ lại bảng
  function render(){
    board.find('td').removeClass('snake head food wall');

    if(food) cellAt(food).addClass('food');

    // vẽ rắn
    for(var i=0;i<snake.length;i++){
      var pos = snake[i];
      var td = cellAt(pos);
      td.addClass('snake');
      if(i===snake.length-1) td.addClass('head');
    }

    // vẽ tường
    for(var i=0;i<walls.length;i++){
      cellAt(walls[i]).addClass('wall');
    }
    $('#score').text(score);
  }

  // Bước di chuyển của con rắn
  function step(){
    if (!running) return;
    direction = nextDirection;
    const head = snake.at(-1);
    const move = {left:[0,-1], right:[0,1], up:[-1,0], down:[1,0]}[direction];
    const nr = (head.r + move[0] + ROWS) % ROWS, nc = (head.c + move[1] + COLS) % COLS;
    const newHead = {r: nr, c: nc};

    // kiểm tra ăn thức ăn
    var willGrow = (food && newHead.r===food.r && newHead.c===food.c);

    // Va chạm với chính mình hoặc tường
    if (snake.some(p => p.r === newHead.r && p.c === newHead.c) ||
        walls.some(w => w.r === newHead.r && w.c === newHead.c)) {
      return gameOver();
    }

    // thêm đầu mới
    snake.push(newHead);

    if(willGrow){
      score += 1;
      food = null;
      placeFood();
    } else {
      snake.shift();
    }

    render();
  }

  // Bắt đầu trò chơi
  function startGame(){
    if(running) return;
    running = true;

    if(!board.find('td').length) makeBoard();
    if(snake.length === 0) placeSnake();
    if(!food) placeFood();
    if(!walls) placeWalls();

    render();
    timer = setInterval(step, 200);
    $('#startBtn').prop('disabled',true);
  }

  // Tạm dừng trò chơi
  function pauseGame(){
    if(!running) return;
    running = false;
    clearInterval(timer); timer = null;
    $('#startBtn').prop('disabled',false);
  }

  // Khởi động lại trò chơi
  function restartGame(){
    clearInterval(timer); timer=null; running=false;
    board.find('td').removeClass('snake head food');
    food = null; score = 0; direction='right'; nextDirection='right';
    makeBoard(); placeSnake(); placeFood(); placeWalls(); render();
    $('#startBtn').prop('disabled',false);
  }

  // Kết thúc trò chơi
  function gameOver(){
    pauseGame();
    alert('Game over! Điểm của bạn: '+score);
    restartGame();
  }

  // keyboard
  $(document).on('keydown', function(e){
    var map = {
      37: 'left', 
      39: 'right',
      38: 'up',
      40: 'down',
    };
    var nd = map[e.which];
    if(nd){
      // không cho phép quay ngược đầu rắn
      if((direction==='left' && nd==='right') || (direction==='right' && nd==='left') || (direction==='up' && nd==='down') || (direction==='down' && nd==='up')){
        return;
      }
      nextDirection = nd;
      e.preventDefault();
    }
  });

  $('#startBtn').on('click', function(){startGame();});
  $('#pauseBtn').on('click', function(){ pauseGame(); });
  $('#restartBtn').on('click', function(){ restartGame(); });

  makeBoard(); placeSnake(); placeFood(); placeWalls(); render();
});
