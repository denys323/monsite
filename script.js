// Loader
let progress=0;
const progressBar=document.getElementById('progress-bar');
const loader=document.getElementById('loader');
const main=document.getElementById('main');
let loaderInterval=setInterval(()=>{
  progress+=1;
  progressBar.style.width=progress+'%';
  if(progress>=100){clearInterval(loaderInterval);loader.style.display='none';main.style.display='block';loadOS();}
},30);

// Fonction pour charger OS depuis localStorage
function loadOS(){
  const saved=localStorage.getItem('VIVER_OS');
  if(saved){
    const data=JSON.parse(saved);
    if(data.folders){
      document.getElementById('folder-container').innerHTML='';
      data.folders.forEach(name=>{
        const div=document.createElement('div');
        div.classList.add('folder');
        div.textContent=name;
        folderContainer.appendChild(div);
        addFolderEvents(div);
      });
    }
  }
}

// Menus et bureau
const taskBtns=document.querySelectorAll('.task-btn');
const menus=document.querySelectorAll('.menu');
const closeBtns=document.querySelectorAll('.close-btn');
const desktopIcons=document.querySelectorAll('.desktop-icon');

taskBtns.forEach(btn=>btn.addEventListener('click',()=>{
  openMenu(btn.dataset.menu);
}));
desktopIcons.forEach(icon=>icon.addEventListener('dblclick',()=>{
  openMenu(icon.dataset.menu);
}));

function openMenu(id){
  const menu=document.getElementById(id);
  menu.style.display='block';
  setTimeout(()=>menu.classList.add('show'),10);
}

// Paramètres
document.getElementById('settings-btn').addEventListener('click',()=>openMenu('menuSettings'));

// Fermer menus
closeBtns.forEach(btn=>btn.addEventListener('click',()=>{
  const menu=btn.parentElement.parentElement;
  menu.classList.remove('show');
  setTimeout(()=>{menu.style.display='none';},300);
}));

// Drag & resize
menus.forEach(menu=>{
  const header=menu.querySelector('.menu-header');
  let offsetX=0,offsetY=0,isDragging=false;
  header.addEventListener('mousedown',e=>{
    isDragging=true;
    const rect=menu.getBoundingClientRect();
    offsetX=e.clientX-rect.left;
    offsetY=e.clientY-rect.top;
    menu.style.transition='none';
  });
  document.addEventListener('mousemove',e=>{
    if(!isDragging) return;
    let left=e.clientX-offsetX;
    let top=e.clientY-offsetY;
    left=Math.max(0,Math.min(window.innerWidth-menu.offsetWidth,left));
    top=Math.max(0,Math.min(window.innerHeight-menu.offsetHeight,top));
    menu.style.left=left+'px';
    menu.style.top=top+'px';
  });
  document.addEventListener('mouseup',()=>{if(isDragging){isDragging=false;menu.style.transition='transform 0.3s ease,opacity 0.3s ease';}});
  // Resizer
  const resizer=document.createElement('div');
  resizer.classList.add('menu-resizer');
  menu.appendChild(resizer);
  let isResizing=false,startX,startY,startW,startH;
  resizer.addEventListener('mousedown',e=>{
    e.stopPropagation();isResizing=true;
    startX=e.clientX; startY=e.clientY;
    startW=menu.offsetWidth; startH=menu.offsetHeight;
    document.body.style.userSelect='none';
  });
  document.addEventListener('mousemove',e=>{
    if(!isResizing) return;
    let newW=startW+(e.clientX-startX);
    let newH=startH+(e.clientY-startY);
    newW=Math.max(100,Math.min(window.innerWidth-menu.offsetLeft,newW));
    newH=Math.max(100,Math.min(window.innerHeight-menu.offsetTop,newH));
    menu.style.width=newW+'px';
    menu.style.height=newH+'px';
  });
  document.addEventListener('mouseup',()=>{if(isResizing){isResizing=false;document.body.style.userSelect='';}});
});

// Paramètres sliders
const brightnessSlider=document.getElementById('brightness-slider');
const themeSelect=document.getElementById('theme-select');
const rickMode=document.getElementById('rick-mode');
brightnessSlider.addEventListener('input',()=>{document.getElementById('background').style.filter=`brightness(${brightnessSlider.value}%)`;});
themeSelect.addEventListener('change',()=>{document.body.style.background=themeSelect.value==='dark'?'#111':'';});

// Calculatrice
const calcDisplay=document.getElementById('calc-display');
const calcButtons=document.querySelectorAll('#calc-buttons button');
let calcValue='';
calcButtons.forEach(btn=>btn.addEventListener('click',()=>{
  const val=btn.textContent;
  if(val==='C'){calcValue='';calcDisplay.value='';}
  else if(val==='='){try{calcValue=eval(calcValue);calcDisplay.value=calcValue;}catch{calcDisplay.value='Error';calcValue='';}}
  else{calcValue+=val;calcDisplay.value=calcValue;}
}));

// Snake
const canvas=document.getElementById('snake-game');
const ctx=canvas.getContext('2d');
const scale=20;
const rows=canvas.height/scale;
const cols=canvas.width/scale;
let snake=[{x:10,y:10}],direction={x:0,y:0},food={x:Math.floor(Math.random()*cols),y:Math.floor(Math.random()*rows)},gameInterval,invincible=false;
rickMode.addEventListener('change',()=>{invincible=rickMode.checked;});
function drawSnake(){
  ctx.fillStyle="#fff"; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle="red"; ctx.fillRect(food.x*scale,food.y*scale,scale,scale);
  ctx.fillStyle="green"; snake.forEach(part=>ctx.fillRect(part.x*scale,part.y*scale,scale,scale));
  const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y};
  if(!invincible && (head.x<0||head.x>=cols||head.y<0||head.y>=rows||snake.some(s=>s.x===head.x&&s.y===head.y))){snake=[{x:10,y:10}];direction={x:0,y:0};return;}
  snake.unshift(head);
  if(head.x===food.x&&head.y===food.y){food={x:Math.floor(Math.random()*cols),y:Math.floor(Math.random()*rows)};}
  else{snake.pop();}
}
window.addEventListener('keydown',e=>{
  switch(e.key){
    case"ArrowUp": if(direction.y===0)direction={x:0,y:-1}; break;
    case"ArrowDown": if(direction.y===0)direction={x:0,y:1}; break;
    case"ArrowLeft": if(direction.x===0)direction={x:-1,y:0}; break;
    case"ArrowRight": if(direction.x===0)direction={x:1,y:0}; break;
  }
});
function startSnake(){gameInterval=setInterval(drawSnake,150);}
startSnake();

// Explorateur
const folderContainer=document.getElementById('folder-container');
const newFolderBtn=document.getElementById('new-folder');
function addFolderEvents(div){
  div.addEventListener('dblclick',()=>alert("Ouverture du dossier : "+div.textContent));
  div.addEventListener('contextmenu',e=>{e.preventDefault();if(confirm("Supprimer "+div.textContent+" ?")){div.remove();}});
}
newFolderBtn.addEventListener('click',()=>{
  const name=prompt("Nom du nouveau dossier :");
  if(!name) return;
  const div=document.createElement('div');
  div.classList.add('folder');
  div.textContent=name;
  folderContainer.appendChild(div);
  addFolderEvents(div);
});
folderContainer.querySelectorAll('.folder').forEach(div=>addFolderEvents(div));

// Sauvegarde OS
document.getElementById('save-os').addEventListener('click',()=>{
  const folders=[...folderContainer.querySelectorAll('.folder')].map(f=>f.textContent);
  localStorage.setItem('VIVER_OS',JSON.stringify({folders}));
  alert("OS sauvegardé ✅");
});

// Tetris
const tCanvas=document.getElementById('tetris-canvas');
const tCtx=tCanvas.getContext('2d');
const tCols=10,tRows=20,tSize=20;
let tBoard=Array.from({length:tRows},()=>Array(tCols).fill(0));
let tetrominoes=[
  [[1,1,1,1]], // I
  [[1,1],[1,1]], // O
  [[0,1,0],[1,1,1]], // T
  [[1,0,0],[1,1,1]], // J
  [[0,0,1],[1,1,1]], // L
  [[1,1,0],[0,1,1]], // S
  [[0,1,1],[1,1,0]]  // Z
];
let current={x:3,y:0,shape:tetrominoes[Math.floor(Math.random()*tetrominoes.length)]};
function drawTetris(){
  tCtx.fillStyle="#fff"; tCtx.fillRect(0,0,tCanvas.width,tCanvas.height);
  tBoard.forEach((row,y)=>row.forEach((val,x)=>{if(val){tCtx.fillStyle="blue";tCtx.fillRect(x*tSize,y*tSize,tSize,tSize);}}));
  current.shape.forEach((r,dy)=>r.forEach((v,dx)=>{if(v){tCtx.fillStyle="red";tCtx.fillRect((current.x+dx)*tSize,(current.y+dy)*tSize,tSize,tSize);}}));
}
function collision(){return current.shape.some((r,dy)=>r.some((v,dx)=>v&&(tBoard[current.y+dy]===undefined||tBoard[current.y+dy][current.x+dx]!==0))); }
function merge(){current.shape.forEach((r,dy)=>r.forEach((v,dx)=>{if(v)tBoard[current.y+dy][current.x+dx]=v;}));}
function drop(){
  current.y++;
  if(collision()){current.y--; merge(); newPiece(); clearLines();}
}
function newPiece(){current={x:3,y:0,shape:tetrominoes[Math.floor(Math.random()*tetrominoes.length)]}; if(collision()){tBoard=Array.from({length:tRows},()=>Array(tCols).fill(0));}}
function clearLines(){for(let y=tRows-1;y>=0;y--){if(tBoard[y].every(v=>v!==0)){tBoard.splice(y,1);tBoard.unshift(Array(tCols).fill(0)); y++;}}}
document.addEventListener('keydown',e=>{
  if(!document.getElementById('menuTetris').classList.contains('show')) return;
  if(e.key==='ArrowLeft'){current.x--; if(collision())current.x++;}
  if(e.key==='ArrowRight'){current.x++; if(collision())current.x--;}
  if(e.key==='ArrowDown'){drop();}
  if(e.key==='ArrowUp'){current.shape=current.shape[0].map((_,i)=>current.shape.map(row=>row[i]).reverse()); if(collision()){current.shape=current.shape[0].map((_,i)=>current.shape.map(row=>row[i]).reverse());}}
});
setInterval(()=>{drop(); drawTetris();},500);
