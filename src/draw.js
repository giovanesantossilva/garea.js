import { DrawError } from "./error/drawError";

export class Draw {

    #name = null;
    #canvas = null;
    #context = null;
    #drags = null;
    #points = null;
    #disable = false;
    #dragAll = false;
    #dragStart = null;
    #config = {
        radius: 5,
        margin: 30,
        points: 4,
        stroke: 2,
        type: 'area'
    }
    #colors = {
        points: 'rgb(47, 177, 255)',
        stroke: 'rgb(47, 177, 255)',
        area: 'rgba(47, 175, 255, .5)',
        background: 'rgba(0, 0, 0, .6)'
    }
    #resolution = {
        width: window.screen.width,
        height: window.screen.height
    };
    #callbacks = {
        onchange: function () { },
        onmouseup: function () { },
        onmousedown: function () { }
    }
    #recreate = function () { }

    constructor(name, canvas, context) {
        if (typeof name != 'string') {
            throw new DrawError('Type invalid of identifier name!');
        }
        this.#name = name;
        this.#canvas = canvas;
        this.#context = context;
        this.#resolution = {
            width: Math.round(this.#canvas.offsetWidth),
            height: Math.round(this.#canvas.offsetHeight)
        }
    }

    get config() {
        return this.#config;
    }

    get colors() {
        return this.#colors;
    }

    getName() {
        return this.#name;
    }

    setName(name) {
        this.#name = name;
    }

    setRecreate(recreate) {
        this.#recreate = recreate;
    }

    setColor(key, value) {
        if (this.#colors.hasOwnProperty(key)) {
            this.#colors[key] = value;
        }
        return this;
    }

    setConfig(key, value) {
        if (this.#config.hasOwnProperty(key)) {
            this.#config[key] = value;
        }
        return this;
    }

    setResolution(key, value) {
        if (this.#resolution.hasOwnProperty(key)) {
            this.#resolution[key] = value;
        }
        return this;
    }

    setDisable(state) {
        if (typeof state !== 'boolean') {
            throw new DrawError('Type invalid of state!');
        }
        this.#disable = state;
        return this;
    }

    isDisable() {
        return this.#disable;
    }

    onListener(event, callback) {
        if (this.#callbacks.hasOwnProperty(event)) {
            this.#callbacks[event] = callback;
        }
        return this;
    }

    getPoints() {
        return Object.values(this.#points);
    }

    setPoints(points) {
        if (this.#config.type === 'line' && points.length > 8) {
            throw new DrawError('Line type must have at most eight points');
        }
        if (this.#config.type === 'area' && points.length < 3) {
            throw new DrawError('Area type must have three points or more');
        }
        this.#drags = {};
        this.#points = {};
        points.forEach((point, index) => {
            this.#drags[`p${index + 1}`] = false;
            this.#points[`p${index + 1}`] = { x: Math.round(point.x), y: Math.round(point.y) };
        });
        return this;
    }

    #validatePoints() {
        if(this.#points) return;
        if (this.#config.type === 'line') {
            const w = this.#resolution.width;
            const h = this.#resolution.height;
            this.setPoints([
                { x: Math.round(w * .1),   y: Math.round(h / 2) },
                { x: Math.round(w * .214), y: Math.round(h / 2) },
                { x: Math.round(w * .329), y: Math.round(h / 2) },
                { x: Math.round(w * .443), y: Math.round(h / 2) },
                { x: Math.round(w * .557), y: Math.round(h / 2) },
                { x: Math.round(w * .671), y: Math.round(h / 2) },
                { x: Math.round(w * .786), y: Math.round(h / 2) },
                { x: Math.round(w * .9),   y: Math.round(h / 2) },
            ]);
        }
        if (this.#config.type === 'area') {
            this.setPoints([
                { x: this.#config.margin, y: this.#config.margin },
                { x: Math.round((this.#resolution.width - this.#config.margin) / 2), y: this.#config.margin },
                { x: this.#resolution.width - this.#config.margin, y: this.#config.margin },
                { x: this.#resolution.width - this.#config.margin, y: Math.round((this.#resolution.height - this.#config.margin) / 2) },
                { x: this.#resolution.width - this.#config.margin, y: this.#resolution.height - this.#config.margin },
                { x: Math.round((this.#resolution.width - this.#config.margin) / 2), y: this.#resolution.height - this.#config.margin },
                { x: this.#config.margin, y: this.#resolution.height - this.#config.margin },
                { x: this.#config.margin, y: Math.round((this.#resolution.height - this.#config.margin) / 2) }
            ]);
        }
    }

    reset() {
        this.#points = null;
        this.#recreate();
        this.#callbacks.onchange(this.getPoints());
    }

    create() {
        this.#validatePoints();
        this.#background();
        this.#clearArea();
        this.#createArea();
        for (const point in this.#points) {
            if(this.#points.hasOwnProperty(point)) {
                this.#createCircle(this.#points[point]);
            }
        }
    }

    #background() {
        this.#context.fillStyle = this.#colors.background;
        this.#context.fillRect(0, 0, this.#resolution.width, this.#resolution.height);
    }

    #drawArea() {
        this.#context.beginPath();
        this.#context.moveTo(this.#points.p1.x, this.#points.p1.y);
        for (const point in this.#points) {
            if(this.#points.hasOwnProperty(point)) {
                this.#context.lineTo(this.#points[point].x, this.#points[point].y);
            }
        }
        this.#context.lineTo(this.#points.p1.x, this.#points.p1.y);
        this.#context.closePath();
    }

    #drawLine() {
        this.#context.beginPath();
        const pts = Object.values(this.#points);
        this.#context.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
            this.#context.lineTo(pts[i].x, pts[i].y);
        }
        this.#context.stroke();
    }

    #createArea() {
        this.#context.globalCompositeOperation = 'source-over';
        this.#context.fillStyle = this.#colors.area;
        this.#context.strokeStyle = this.#colors.stroke;
        this.#context.lineWidth = this.#config.stroke;
        if (this.#config.type === 'line') {
            this.#drawLine();
        } else {
            this.#drawArea();
            this.#context.stroke();
            this.#context.fill();
        }
    }

    #clearArea() {
        if (this.#config.type === 'line') return;
        this.#context.globalCompositeOperation = 'destination-out';
        this.#drawArea();
        this.#context.fill();
    }

    #createCircle(point) {
        this.#context.fillStyle = this.#colors.points;
        this.#context.beginPath();
        this.#context.arc(point.x, point.y, this.#config.radius, 0, Math.PI * 2, true);
        this.#context.closePath();
        this.#context.fill();
    }

    createListeners() {
        this.#canvas.onmousedown = this.#onMouseDown.bind(this);
        document.addEventListener('mousemove', this.#onMouseMove.bind(this));
        document.addEventListener('mouseup', this.#onMouseUp.bind(this));
    }

    #getPosition(event) {
        const rect = this.#canvas.getBoundingClientRect();
        const x = Math.round(Math.max(this.#config.radius, Math.min(event.clientX - rect.left, this.#resolution.width - this.#config.radius)));
        const y = Math.round(Math.max(this.#config.radius, Math.min(event.clientY - rect.top, this.#resolution.height - this.#config.radius)));
        return { x, y };
    }

    #isInsideArea(x, y) {
        this.#drawArea();
        return this.#context.isPointInPath(x, y);
    }

    #onMouseDown(event) {
        let pointHit = false;
        for(let point in this.#points) {
            if(this.#points.hasOwnProperty(point)) {
                if(
                    (event.offsetX >= this.#points[point].x - (this.#config.radius + 3)) &&
                    (event.offsetX <= this.#points[point].x + (this.#config.radius + 3)) &&
                    (event.offsetY >= this.#points[point].y - (this.#config.radius + 3)) &&
                    (event.offsetY <= this.#points[point].y + (this.#config.radius + 3))
                ) {
                    this.#drags[point] = true;
                    this.#canvas.style.cursor = 'crosshair';
                    pointHit = true;
                    break;
                }
            }
        }
        if(!pointHit && this.#isInsideArea(event.offsetX, event.offsetY)) {
            this.#dragAll = true;
            this.#dragStart = { x: event.offsetX, y: event.offsetY };
            this.#canvas.style.cursor = 'move';
        }
        this.#callbacks.onmousedown({ x: event.offsetX, y: event.offsetY });
    }

    #onMouseUp(event) {
        if(Object.values(this.#drags).indexOf(true) !== -1 || this.#dragAll) {
            this.#callbacks.onchange(this.getPoints());
        }
        this.#canvas.style.cursor = 'default';
        for (const point in this.#drags) {
            this.#drags[point] = false;
        }
        this.#dragAll = false;
        this.#dragStart = null;
        const pos = this.#getPosition(event);
        this.#callbacks.onmouseup(pos);
    }

    #onMouseMove(event) {
        if (this.#disable) return;
        const pos = this.#getPosition(event);
        if(this.#dragAll) {
            const dx = pos.x - this.#dragStart.x;
            const dy = pos.y - this.#dragStart.y;
            const points = Object.values(this.#points);
            const minX = Math.min(...points.map(p => p.x));
            const maxX = Math.max(...points.map(p => p.x));
            const minY = Math.min(...points.map(p => p.y));
            const maxY = Math.max(...points.map(p => p.y));
            const clampedDx = Math.max(this.#config.radius - minX, Math.min(dx, this.#resolution.width - this.#config.radius - maxX));
            const clampedDy = Math.max(this.#config.radius - minY, Math.min(dy, this.#resolution.height - this.#config.radius - maxY));
            for (let point in this.#points) {
                this.#points[point] = {
                    x: Math.round(this.#points[point].x + clampedDx),
                    y: Math.round(this.#points[point].y + clampedDy)
                };
            }
            this.#dragStart = { x: Math.round(this.#dragStart.x + clampedDx), y: Math.round(this.#dragStart.y + clampedDy) };
            this.#recreate();
            return;
        }
        for (let drag in this.#drags) {
            if(this.#drags[drag]) {
                this.#points[drag] = pos;
                this.#recreate();
            }
        }
    }

}