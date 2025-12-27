const BACKGROUND = "#272727";
const FOREGROUND = "#fefefe";
const VERTEX_THICKNESS = 10;
const LINE_THICKNESS = 1;
const FPS = 60;

const canvas = document.getElementById("canvas");

canvas.width = 800;
canvas.height = 800;
const ctx = canvas.getContext("2d");

/* 
   User Input
*/

const scaleXInput = document.getElementById('scaleX');
const scaleYInput = document.getElementById('scaleY');
const scaleZInput = document.getElementById('scaleZ');

const translateXInput = document.getElementById('translateX');
const translateYInput = document.getElementById('translateY');
const translateZInput = document.getElementById('translateZ');

const rotateXInput = document.getElementById('rotateX');
const rotateYInput = document.getElementById('rotateY');
const rotateZInput = document.getElementById('rotateZ');


let manualScale = { x: 1, y: 1, z: 1 };
let manualTranslate = { x: 0, y: 0, z: 0 };
let manualRotate = { x: 0, y: 0, z: 0 };


scaleXInput.addEventListener('input', (e) => {
    manualScale.x = parseFloat(e.target.value) || 1;
});
scaleYInput.addEventListener('input', (e) => {
    manualScale.y = parseFloat(e.target.value) || 1;
});
scaleZInput.addEventListener('input', (e) => {
    manualScale.z = parseFloat(e.target.value) || 1;
});


translateXInput.addEventListener('input', (e) => {
    manualTranslate.x = parseFloat(e.target.value) || 0;
});
translateYInput.addEventListener('input', (e) => {
    manualTranslate.y = parseFloat(e.target.value) || 0;
});
translateZInput.addEventListener('input', (e) => {
    manualTranslate.z = parseFloat(e.target.value) || 0;
});


rotateXInput.addEventListener('input', (e) => {
    let value = parseFloat(e.target.value) || 0;
    value = ((value % 360) + 360) % 360;
    e.target.value = value;
    manualRotate.x = (value * Math.PI) / 180;
});
rotateYInput.addEventListener('input', (e) => {
    let value = parseFloat(e.target.value) || 0;
    value = ((value % 360) + 360) % 360;
    e.target.value = value;
    manualRotate.y = (value * Math.PI) / 180;
});
rotateZInput.addEventListener('input', (e) => {
    let value = parseFloat(e.target.value) || 0;
    value = ((value % 360) + 360) % 360;
    e.target.value = value;
    manualRotate.z = (value * Math.PI) / 180;
});

/*
    Camera control
*/
class Camera {
    constructor() {
        this.posX = 0;
        this.posY = 0;
        this.posZ = -3;
        
        this.yaw = 0;
        this.pitch = 0;
        
        this.isDraggingObject = false;
        this.isDraggingCamera = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;
        
        this.rotationSpeed = 0.005;
        this.moveSpeed = 0.05;
        this.zoomSpeed = 0.1;
        
        this.objectRotX = 0;
        this.objectRotY = 0;
        
        this.keys = {};
    }
    
    reset() {
        this.posX = 0;
        this.posY = 0;
        this.posZ = -3;
        this.yaw = 0;
        this.pitch = 0;
        this.objectRotX = 0;
        this.objectRotY = 0;
    }
    
    update() {
        const moveAmount = this.moveSpeed;
        
        if (this.keys['w'] || this.keys['W']) {
            this.posX += Math.sin(this.yaw) * moveAmount;
            this.posZ += Math.cos(this.yaw) * moveAmount;
        }
        if (this.keys['s'] || this.keys['S']) {
            this.posX -= Math.sin(this.yaw) * moveAmount;
            this.posZ -= Math.cos(this.yaw) * moveAmount;
        }
        if (this.keys['a'] || this.keys['A']) {
            this.posX -= Math.cos(this.yaw) * moveAmount;
            this.posZ += Math.sin(this.yaw) * moveAmount;
        }
        if (this.keys['d'] || this.keys['D']) {
            this.posX += Math.cos(this.yaw) * moveAmount;
            this.posZ -= Math.sin(this.yaw) * moveAmount;
        }
        if (this.keys['q'] || this.keys['Q']) {
            this.posY += moveAmount;
        }
        if (this.keys['e'] || this.keys['E']) {
            this.posY -= moveAmount;
        }
    }
}

const camera = new Camera();

// Mouse events
canvas.addEventListener("mousedown", (e) => {
    if (e.button === 2) {
        camera.isDraggingCamera = true;
        e.preventDefault();
    }
    camera.lastMouseX = e.clientX;
    camera.lastMouseY = e.clientY;
});

canvas.addEventListener("mouseup", () => {
    camera.isDraggingObject = false;
    camera.isDraggingCamera = false;
});

canvas.addEventListener("mouseleave", () => {
    camera.isDraggingObject = false;
    camera.isDraggingCamera = false;
});

canvas.addEventListener("mousemove", (e) => {
    const dx = e.clientX - camera.lastMouseX;
    const dy = e.clientY - camera.lastMouseY;
    
    if (camera.isDraggingObject) {
        camera.objectRotY += dx * camera.rotationSpeed;
        camera.objectRotX += dy * camera.rotationSpeed;
        camera.objectRotX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, camera.objectRotX));
    }
    
    if (camera.isDraggingCamera) {
        camera.yaw += dx * camera.rotationSpeed;
        camera.pitch += dy * camera.rotationSpeed;
        camera.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, camera.pitch));
    }
    
    camera.lastMouseX = e.clientX;
    camera.lastMouseY = e.clientY;
});

canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    camera.posX += Math.sin(camera.yaw) * e.deltaY * camera.zoomSpeed * 0.01;
    camera.posZ += Math.cos(camera.yaw) * e.deltaY * camera.zoomSpeed * 0.01;
});

canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
});

document.addEventListener("keydown", (e) => {
    camera.keys[e.key] = true;
    
    if (e.key === 'r' || e.key === 'R') {
        camera.reset();
    }
});

document.addEventListener("keyup", (e) => {
    camera.keys[e.key] = false;
});

/*
    Rendering functions
*/
function clear(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function screen(v) {
    return {
        x: (v.x + 1) / 2 * canvas.width,
        y: (1 - (v.y + 1) / 2) * canvas.height,
    }
}

function project(v) {
    const z = v.z < 0.1 ? 0.1 : v.z;
    return {
        x: v.x / z,
        y: v.y / z,
        z: z
    }
}

function vertex(projectedV, color, THICKNESS) {
    ctx.fillStyle = color;
    const sv = screen(projectedV);
    ctx.fillRect(sv.x - THICKNESS / 2,
        sv.y - THICKNESS / 2,
        THICKNESS, THICKNESS);
}

function line(v1, v2, color, THICKNESS) {
    ctx.strokeStyle = color;
    ctx.lineWidth = THICKNESS;
    ctx.beginPath();
    ctx.moveTo(v1.x, v1.y);
    ctx.lineTo(v2.x, v2.y);
    ctx.stroke();
}

// Aggiungi questa funzione dopo le altre funzioni di rendering

/*
    @param size - dimensione del piano
    @param divisions - numero di divisioni per lato (griglia)
    @param color - colore delle linee
    @param thickness - spessore delle linee
    Disegna un piano 3D al livello y=0
*/
function drawPlane(size, divisions, color, thickness) {
    const step = size / divisions;
    const halfSize = size / 2;
    
    for (let i = 0; i <= divisions; i++) {
        const z = -halfSize + i * step;
        
        let v1 = { x: -halfSize, y: 0, z: z };
        let v2 = { x: halfSize, y: 0, z: z };
        
        v1 = translate(v1, -camera.posX, -camera.posY, -camera.posZ);
        v1 = rotate_y(v1, -camera.yaw);
        v1 = rotate_x(v1, -camera.pitch);
        
        v2 = translate(v2, -camera.posX, -camera.posY, -camera.posZ);
        v2 = rotate_y(v2, -camera.yaw);
        v2 = rotate_x(v2, -camera.pitch);
        
        if (v1.z > 0 && v2.z > 0) {
            const p1 = project(v1);
            const p2 = project(v2);
            const s1 = screen(p1);
            const s2 = screen(p2);
            line(s1, s2, color, thickness);
        }
    }
    
    for (let i = 0; i <= divisions; i++) {
        const x = -halfSize + i * step;
        
        let v1 = { x: x, y: 0, z: -halfSize };
        let v2 = { x: x, y: 0, z: halfSize };
        
        v1 = translate(v1, -camera.posX, -camera.posY, -camera.posZ);
        v1 = rotate_y(v1, -camera.yaw);
        v1 = rotate_x(v1, -camera.pitch);
        
        v2 = translate(v2, -camera.posX, -camera.posY, -camera.posZ);
        v2 = rotate_y(v2, -camera.yaw);
        v2 = rotate_x(v2, -camera.pitch);
        
        if (v1.z > 0 && v2.z > 0) {
            const p1 = project(v1);
            const p2 = project(v2);
            const s1 = screen(p1);
            const s2 = screen(p2);
            line(s1, s2, color, thickness);
        }
    }
}

function drawAxisLine(v1, v2, color, thickness) {
    v1 = translate(v1, -camera.posX, -camera.posY, -camera.posZ);
    v1 = rotate_y(v1, -camera.yaw);
    v1 = rotate_x(v1, -camera.pitch);
    
    v2 = translate(v2, -camera.posX, -camera.posY, -camera.posZ);
    v2 = rotate_y(v2, -camera.yaw);
    v2 = rotate_x(v2, -camera.pitch);
    
    if (v1.z > 0 && v2.z > 0) {
        const p1 = project(v1);
        const p2 = project(v2);
        const s1 = screen(p1);
        const s2 = screen(p2);
        line(s1, s2, color, thickness);
    }
}

/*
    Transformations
*/
function translate(v, dx, dy, dz) {
    return {
        x: v.x + dx,
        y: v.y + dy,
        z: v.z + dz,
    }
}

function rotate_x(v, theta) {
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return {
        x: v.x,
        y: v.y * cos - v.z * sin,
        z: v.y * sin + v.z * cos,
    }
}

function rotate_y(v, theta) {
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return {
        x: v.x * cos + v.z * sin,
        y: v.y,
        z: -v.x * sin + v.z * cos,
    }
}

function rotate_z(v, theta) {
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return {
        x: v.x * cos - v.y * sin,
        y: v.x * sin + v.y * cos,
        z: v.z,
    }
}

function parseOBJ(objText) {
    const vertices = [];
    const faces = [];
    const lines = objText.split('\n');
    
    for (let line of lines) {
        line = line.trim();
        if (line.startsWith('v ')) {
            const parts = line.split(/\s+/);
            vertices.push({
                x: parseFloat(parts[1]),
                y: parseFloat(parts[2]),
                z: parseFloat(parts[3])
            });
        }
        else if (line.startsWith('f ')) {
            const parts = line.split(/\s+/).slice(1);
            const faceIndices = parts.map(part => {
                const vertexIndex = parseInt(part.split('/')[0]);
                return vertexIndex - 1;
            });
            faces.push(faceIndices);
        }
    }
    
    return { vertices, faces };
}

function extractEdges(faces) {
    const edgesSet = new Set();
    
    for (const face of faces) {
        for (let i = 0; i < face.length; i++) {
            const a = face[i];
            const b = face[(i + 1) % face.length];
            const key = a < b ? `${a},${b}` : `${b},${a}`;
            edgesSet.add(key);
        }
    }
    
    return Array.from(edgesSet).map(s => s.split(',').map(Number));
}

function normalizeVertices(vertices) {
    if (vertices.length === 0) return vertices;
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    
    for (const v of vertices) {
        minX = Math.min(minX, v.x);
        maxX = Math.max(maxX, v.x);
        minY = Math.min(minY, v.y);
        maxY = Math.max(maxY, v.y);
        minZ = Math.min(minZ, v.z);
        maxZ = Math.max(maxZ, v.z);
    }
    
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const centerZ = (minZ + maxZ) / 2;
    
    const rangeX = maxX - minX;
    const rangeY = maxY - minY;
    const rangeZ = maxZ - minZ;
    const maxRange = Math.max(rangeX, rangeY, rangeZ);
    
    const scaleValue = maxRange > 0 ? 1 / maxRange : 1;
    
    return vertices.map(v => ({
        x: (v.x - centerX) * scaleValue,
        y: (v.y - centerY) * scaleValue,
        z: (v.z - centerZ) * scaleValue
    }));
}

const vv_cube = [
    {x:-0.5, y:-0.5, z:-0.5},
    {x:0.5, y:-0.5, z:-0.5},
    {x:0.5, y:0.5, z:-0.5},
    {x:-0.5, y:0.5, z:-0.5},
    {x:-0.5, y:-0.5, z:0.5},
    {x:0.5, y:-0.5, z:0.5},
    {x:0.5, y:0.5, z:0.5},
    {x:-0.5, y:0.5, z:0.5},
];

const edges_cube = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]
];

let vv = vv_cube;
let edges = edges_cube;

const fileInput = document.getElementById('objFile');
if (fileInput) {
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const objText = event.target.result;
                const { vertices, faces } = parseOBJ(objText);
                
                if (vertices.length > 0) {
                    vv = normalizeVertices(vertices);
                    edges = extractEdges(faces);
                    camera.reset();
                    console.log(`Caricato modello con ${vv.length} vertici e ${edges.length} spigoli`);
                }
            };
            reader.readAsText(file);
        }
    });
}

function loop() {
    clear(BACKGROUND);
    
    camera.update();

    // Disegna il piano di riferimento
    drawPlane(10, 20, "#404040", 0.5);
    
    // Disegna assi di riferimento (opzionale)
    // Asse X (rosso)
    drawAxisLine({ x: -5, y: 0, z: 0 }, { x: 5, y: 0, z: 0 }, "#ff0000", 2);
    // Asse Y (verde)
    drawAxisLine({ x: 0, y: -5, z: 0 }, { x: 0, y: 5, z: 0 }, "#00ff00", 2);
    // Asse Z (blu)
    drawAxisLine({ x: 0, y: 0, z: -5 }, { x: 0, y: 0, z: 5 }, "#0000ff", 2);

    const transformed = [];

    for (let i = 0; i < vv.length; i++) {
        let v = vv[i];
        v = {
            x: v.x * manualScale.x,
            y: v.y * manualScale.y,
            z: v.z * manualScale.z
        };
        
        v = rotate_x(v, manualRotate.x);
        v = rotate_y(v, manualRotate.y);
        v = rotate_z(v, manualRotate.z);
        
        v = rotate_y(v, camera.objectRotY);
        v = rotate_x(v, camera.objectRotX);
        
        v = translate(v, manualTranslate.x, manualTranslate.y, manualTranslate.z);
        
        v = translate(v, -camera.posX, -camera.posY, -camera.posZ);
        
        v = rotate_y(v, -camera.yaw);
        v = rotate_x(v, -camera.pitch);

        transformed.push(v);
    }

    const projected = transformed.map(v => project(v));
    
    for (const [i, j] of edges) {
        if (transformed[i].z > 0 && transformed[j].z > 0) { 
            const a = screen(projected[i]);
            const b = screen(projected[j]);
            line(a, b, FOREGROUND, LINE_THICKNESS);
        }
    }

    requestAnimationFrame(loop);
}

loop();