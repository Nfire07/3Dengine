const BACKGROUND = "#c2c2c2";
const FOREGROUND = "#212121";
const VERTEX_THICKNESS = 10;
const LINE_THICKNESS = 2;
const FPS = 60;
const ROTATION_STEP = Math.PI/10;

const SCALE_X = 1;
const SCALE_Y = 1;
const SCALE_Z = 1;

const TRANSLATE_X = 0;
const TRANSLATE_Y = 0;
const TRANSLATE_Z = 2;

const canvas = document.getElementById("canvas");
canvas.width = 800;
canvas.height = 800;
const ctx = canvas.getContext("2d");
/*
mouse control
*/

let drag = false;
let lastMouse = { x: 0, y: 0 };
let rotX = 0;
let rotY = 0;
let translateZMouse = TRANSLATE_Z;

canvas.addEventListener("mousedown", (e) => {
    drag = true;
    lastMouse.x = e.clientX;
    lastMouse.y = e.clientY;
});

canvas.addEventListener("mouseup", () => {
    drag = false;
});

canvas.addEventListener("mouseleave", () => {
    drag = false;
});

canvas.addEventListener("mousemove", (e) => {
    if (!drag) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;

    rotY += dx * 0.01;
    rotX += dy * 0.01;

    lastMouse.x = e.clientX;
    lastMouse.y = e.clientY;
});


canvas.addEventListener("wheel", (e) => {
    translateZMouse += e.deltaY * 0.01; 
    if (translateZMouse < 0.1) translateZMouse = 0.1;
});



/*
    @param clear color
    @return none
    clears the screen
*/
function clear(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/*
    @param v in normalized device coordinates [-1,1]
    @return screen coordinates (pixels)
*/
function screen(v) {
    return {
        x: (v.x + 1) / 2 * canvas.width,
        y: (1 - (v.y + 1) / 2) * canvas.height,
    }
}

/*
    @param v in normalized device coordinates [-1,1]
    @return projected coordinates from a xyz plane to xy plane
*/

function project(v) {
    return {
        x: v.x / v.z,
        y: v.y / v.z,
    }
}

/*
    @param vertex(x,y)
    @return none
    draws on the screen a vertex with coordinates from 0 to 1
*/
function vertex(v, color, THICKNESS) {
    ctx.fillStyle = color;
    const sv = screen(project(v));
    ctx.fillRect(sv.x - THICKNESS / 2,
        sv.y - THICKNESS / 2,
        THICKNESS, THICKNESS);
}

/*
    @param vertex1 vertex2
    @return none
    draws line between two verteces
*/
function line(v1, v2, color, THICKNESS) {
    ctx.strokeStyle = color;
    ctx.lineWidth = THICKNESS;
    ctx.beginPath();
    ctx.moveTo(v1.x, v1.y);
    ctx.lineTo(v2.x, v2.y);
    ctx.stroke();
}

/*
    Transformations
*/
function translate_x(v, dx) {
    return {
        x: v.x + dx,
        y: v.y,
        z: v.z,
    }
}

function translate_y(v, dy) {
    return {
        x: v.x,
        y: v.y + dy,
        z: v.z,
    }
}

function translate_z(v, dz) {
    return {
        x: v.x,
        y: v.y,
        z: v.z + dz,
    }
}

function translate_xyz(v, d) {
    return {
        x: v.x + d,
        y: v.y + d,
        z: v.z + d,
    }
}

function rotate_yz(v, theta){
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return {
        x: v.x,
        y: v.y * cos - v.z * sin,
        z: v.y * sin + v.z * cos,
    }
}

function rotate_xz(v, theta){
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return {
        x: v.x * cos - v.z * sin,
        y: v.y,
        z: v.x * sin + v.z * cos,
    }
}

function rotate_xy(v, theta){
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return {
        x: v.x * cos - v.y * sin,
        y: v.x * sin + v.y * cos,
        z: v.z,
    }
}

function scale_x(v, factor) {
    return {
        x: v.x * factor,
        y: v.y,
        z: v.z,
    };
}

function scale_y(v, factor) {
    return {
        x: v.x,
        y: v.y * factor,
        z: v.z,
    };
}

function scale_z(v, factor) {
    return {
        x: v.x,
        y: v.y,
        z: v.z * factor,
    };
}


const vv_piramid = [
    {x:-0.5, y:-0.5, z:0},
    {x:0.5, y:-0.5, z:0},
    {x:0.5, y:0.5, z:0},
    {x:-0.5, y:0.5, z:0},
    {x:0, y:0, z:1},
];

const ff_piramid = [
    [0,1,2],[0,2,3],
    [0,1,4],[1,2,4],[2,3,4],[3,0,4],
];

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

const ff_cube = [
    [0,1,2],[0,2,3],
    [4,6,5],[4,7,6],
    [0,3,7],[0,7,4],
    [1,5,6],[1,6,2],
    [3,2,6],[3,6,7],
    [0,4,5],[0,5,1],
];

const vv_box = [
    {x:-1, y:-0.5, z:-0.25},
    {x:1, y:-0.5, z:-0.25},
    {x:1, y:0.5, z:-0.25},
    {x:-1, y:0.5, z:-0.25},
    {x:-1, y:-0.5, z:0.25},
    {x:1, y:-0.5, z:0.25},
    {x:1, y:0.5, z:0.25},
    {x:-1, y:0.5, z:0.25},
];

const ff_box = [
    [0,1,2],[0,2,3],
    [4,6,5],[4,7,6],
    [0,3,7],[0,7,4],
    [1,5,6],[1,6,2],
    [3,2,6],[3,6,7],
    [0,4,5],[0,5,1],
];

const vv = vv_cube;
const ff = ff_cube;

let angle = 0;

function loop() {
    clear(BACKGROUND);

    const dt = 1 / FPS;
    angle += ROTATION_STEP * dt;

    const transformed = [];

    for (let i = 0; i < vv.length; i++) {
        let rv = rotate_yz(vv[i], rotY);
        rv = rotate_xz(rv, rotX);

        let scaledv = scale_x(rv,SCALE_X);
        scaledv = scale_y(scaledv,SCALE_Y);
        scaledv = scale_z(scaledv,SCALE_Z);

        let tv = translate_x(scaledv, TRANSLATE_X);
        tv = translate_y(tv, TRANSLATE_Y);
        tv = translate_z(tv, translateZMouse);
        const v = tv;

        transformed.push(v);

        const sv = screen(project(v));
        vertex(sv, FOREGROUND, VERTEX_THICKNESS);
    }

    const edgesSet = new Set();

    for (const f of ff) {
        for (let i = 0; i < f.length; i++) {
            const a = f[i];
            const b = f[(i + 1) % f.length];
            const key = a < b ? `${a},${b}` : `${b},${a}`;
            edgesSet.add(key);
        }
    }

    const edges = Array.from(edgesSet).map(s => s.split(',').map(Number));


    for (const [i, j] of edges) {
        const a = screen(project(transformed[i]));
        const b = screen(project(transformed[j]));
        line(a, b, FOREGROUND, LINE_THICKNESS);
    }

    requestAnimationFrame(loop);
}

loop();
