
const bg = document.getElementById("bgCanvas");
const bgCtx = bg.getContext("2d");

function resizeBG(){
  bg.width = window.innerWidth;
  bg.height = window.innerHeight;
}
resizeBG();
window.addEventListener("resize", resizeBG);

let particles=[];
for(let i=0;i<80;i++){
  particles.push({
    x:Math.random()*bg.width,
    y:Math.random()*bg.height,
    r:Math.random()*2+1,
    dx:(Math.random()-0.5)*0.7,
    dy:(Math.random()-0.5)*0.7
  });
}

function animateBG(){
  bgCtx.clearRect(0,0,bg.width,bg.height);
  particles.forEach(p=>{
    p.x+=p.dx;
    p.y+=p.dy;

    if(p.x<0||p.x>bg.width) p.dx*=-1;
    if(p.y<0||p.y>bg.height) p.dy*=-1;

    bgCtx.beginPath();
    bgCtx.arc(p.x,p.y,p.r,0,Math.PI*2);
    bgCtx.fillStyle="rgba(255,105,180,.7)";
    bgCtx.fill();
  });
  requestAnimationFrame(animateBG);
}
animateBG();



const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 1100;
canvas.height = 600;

let painting=false;
let tool="brush";
let colorPicker=document.getElementById("colorPicker");
let sizeSlider=document.getElementById("sizeSlider");

let color=colorPicker.value;
let size=sizeSlider.value;


let undoStack=[];
let redoStack=[];

function saveState(){
  undoStack.push(canvas.toDataURL());
  if(undoStack.length>30) undoStack.shift();
  redoStack=[];
}

function restoreState(stack,opposite){
  if(!stack.length) return;
  opposite.push(canvas.toDataURL());
  let img=new Image();
  img.src=stack.pop();
  img.onload=()=>ctx.drawImage(img,0,0);
}


const cursorCanvas=document.createElement("canvas");
cursorCanvas.width=canvas.width;
cursorCanvas.height=canvas.height;
cursorCanvas.style.position="absolute";
cursorCanvas.style.left=canvas.offsetLeft+"px";
cursorCanvas.style.top=canvas.offsetTop+"px";
cursorCanvas.style.pointerEvents="none";
document.querySelector(".canvas-wrapper").appendChild(cursorCanvas);

const cctx=cursorCanvas.getContext("2d");

canvas.addEventListener("mousemove",e=>{
  cctx.clearRect(0,0,cursorCanvas.width,cursorCanvas.height);
  cctx.beginPath();
  cctx.arc(e.offsetX,e.offsetY,size/2,0,Math.PI*2);
  cctx.strokeStyle="hotpink";
  cctx.lineWidth=2;
  cctx.stroke();
});

canvas.addEventListener("mousedown",()=>{
  painting=true;
  saveState();
  ctx.beginPath();
});

canvas.addEventListener("mouseup",()=>{
  painting=false;
  ctx.beginPath();
});

canvas.addEventListener("mousemove",e=>{
  if(!painting) return;

  ctx.lineWidth=size;
  ctx.lineCap="round";
  ctx.strokeStyle = tool==="eraser" ? "#ffffff" : color;

  ctx.lineTo(e.offsetX,e.offsetY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(e.offsetX,e.offsetY);
});

let showGrid=false;
function drawGrid(){
  if(!showGrid) return;
  ctx.strokeStyle="rgba(0,0,0,.08)";
  for(let i=0;i<canvas.width;i+=25){
    ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i,canvas.height); ctx.stroke();
  }
  for(let i=0;i<canvas.height;i+=25){
    ctx.beginPath(); ctx.moveTo(0,i); ctx.lineTo(canvas.width,i); ctx.stroke();
  }
}


document.getElementById("brush").onclick=()=> tool="brush";
document.getElementById("eraser").onclick=()=> tool="eraser";

colorPicker.oninput=e=> color=e.target.value;
sizeSlider.oninput=e=> size=e.target.value;

document.getElementById("grid").onclick=()=>{
  showGrid=!showGrid;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawGrid();
};

document.getElementById("clear").onclick=()=>{
  saveState();
  ctx.clearRect(0,0,canvas.width,canvas.height);
};

document.getElementById("undo").onclick=()=> restoreState(undoStack,redoStack);
document.getElementById("redo").onclick=()=> restoreState(redoStack,undoStack);

document.getElementById("download").onclick=()=>{
  const link=document.createElement("a");
  link.download="art.png";
  link.href=canvas.toDataURL();
  link.click();
};


document.addEventListener("keydown",e=>{
  if(e.key==="b") tool="brush";
  if(e.key==="e") tool="eraser";
  if(e.ctrlKey && e.key==="z") restoreState(undoStack,redoStack);
});





canvas.addEventListener("mousedown",(e)=>{
    painting=true;
    saveState();
    const rect = canvas.getBoundingClientRect();
    startX = e.offsetX;
    startY = e.offsetY;
    if(tool === "brush" || tool === "eraser"){
        ctx.beginPath();
        ctx.moveTo(startX,startY);
    }
});

canvas.addEventListener("mouseup",(e)=>{
    if(!painting) return;
    painting=false;
    const rect = canvas.getBoundingClientRect();
    const endX = e.offsetX;
    const endY = e.offsetY;

    if(tool === "rect"){
        ctx.lineWidth = size;
        ctx.strokeStyle = color;
        ctx.strokeRect(startX, startY, endX-startX, endY-startY);
    }

    if(tool === "circle"){
        let radius = Math.hypot(endX-startX, endY-startY);
        ctx.beginPath();
        ctx.arc(startX, startY, radius, 0, Math.PI*2);
        ctx.strokeStyle = color;
        ctx.lineWidth = size;
        ctx.stroke();
    }

    if(tool === "text"){
        let txt = prompt("Enter text:");
        if(txt){
            ctx.fillStyle = color;
            ctx.font = `${size*4}px Poppins`; // scale font by size slider
            ctx.fillText(txt, startX, startY);
        }
    }

    ctx.beginPath();
});