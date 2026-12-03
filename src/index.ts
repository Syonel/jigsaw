import './style.css'; // We'll style this later



let canvas: HTMLCanvasElement = document.getElementById("canvas")! as HTMLCanvasElement;
let ctx = canvas.getContext("2d")!;

/*let p1 = { x: 100, y: 200 };
let p2 = { x: 200, y: 200 };
let p2Size = 10;
let p3 = { x: 150, y: 150 };
let p3Size = 50;
let p4 = { x: 250, y: 100 };
let p4Size = 50;
let p5 = { x: 350, y: 150 };
let p5Size = 50;
let p6 = { x: 300, y: 200 };
let p6Size = 10;
let p7 = { x: 400, y: 200 };

let path = new Path2D();
path.moveTo(p1.x, p1.y);
path.bezierCurveTo(p1.x, p1.y, p2.x, p2.y + p2Size, p2.x, p2.y);
path.bezierCurveTo(p2.x, p2.y - p2Size, p3.x, p3.y + p3Size, p3.x, p3.y);
path.bezierCurveTo(p3.x, p3.y - p3Size, p4.x - p4Size, p4.y, p4.x, p4.y);
path.bezierCurveTo(p4.x + p4Size, p4.y, p5.x, p5.y - p5Size, p5.x, p5.y);
path.bezierCurveTo(p5.x, p5.y + p5Size, p6.x, p6.y - p6Size, p6.x, p6.y);
path.bezierCurveTo(p6.x, p6.y + p6Size, p7.x, p7.y, p7.x, p7.y);

ctx.stroke(path);

ctx.translate(20, 100);
ctx.scale(1.2, 1.2);*/

const randomOffset = (max: number) => {
	return Math.random() * max * 2 - max;
};

type BezierTuple = [number, number, number, number, number, number];

const getCurve = (p1: [number, number], p7: [number, number]) => {
	let direction = Math.random() < 0.5 ? -1 : 1;


	let pieceBump = randomOffset(10);
	let pipCenter = randomOffset(10);
	let pipLeft = -17 + randomOffset(7);
	let pipRight = 17 + randomOffset(7);
	let pipGap = 15 + randomOffset(5);
	let pipTop = 15 * direction + randomOffset(5);

	let center: [number, number] = [(p1[0] + p7[0]) / 2, (p1[1] + p7[1]) / 2];

	let p2: [number, number] = [center[0] + pipCenter - pipGap / 2, center[1] + pieceBump];
	let p3: [number, number] = [center[0] + pipCenter + pipLeft, center[1] - pipTop + pieceBump];
	let p4: [number, number] = [center[0] + pipCenter, center[1] - 25 * direction + pieceBump];
	let p5: [number, number] = [center[0] + pipCenter + pipRight, center[1] - pipTop + pieceBump];
	let p6: [number, number] = [center[0] + pipCenter + pipGap / 2, center[1] + pieceBump];

	let curves: { forward: BezierTuple[], backward: BezierTuple[]; } = {
		forward: [],
		backward: [],
	};
	curves.forward.push([...p1, p2[0], p2[1] + 5 * direction, ...p2]);
	curves.forward.push([p2[0], p2[1] - 5 * direction, p3[0], p3[1] + 10 * direction, ...p3]);
	curves.forward.push([p3[0], p3[1] - 5 * direction, p4[0] + pipLeft / 2, p4[1], ...p4]);
	curves.forward.push([p4[0] + pipRight / 2, p4[1], p5[0], p5[1] - 5 * direction, ...p5]);
	curves.forward.push([p5[0], p5[1] + 10 * direction, p6[0], p6[1] - 5 * direction, ...p6]);
	curves.forward.push([p6[0], p6[1] + 5 * direction, ...p7, ...p7]);


	curves.backward.push([...p7, p6[0], p6[1] + 5 * direction, ...p6]);
	curves.backward.push([p6[0], p6[1] - 5 * direction, p5[0], p5[1] + 10 * direction, ...p5]);
	curves.backward.push([p5[0], p5[1] - 5 * direction, p4[0] + pipRight / 2, p4[1], ...p4]);
	curves.backward.push([p4[0] + pipLeft / 2, p4[1], p3[0], p3[1] - 5 * direction, ...p3]);
	curves.backward.push([p3[0], p3[1] + 10 * direction, p2[0], p2[1] - 5 * direction, ...p2]);
	curves.backward.push([p2[0], p2[1] + 5 * direction, ...p1, ...p1]);

	return curves;
};

const swivel = (t: BezierTuple): BezierTuple => {
	return [t[1], t[0], t[3], t[2], t[5], t[4]];
};

/*for (let x = 0; x < 5; ++x) {
	for (let y = 0; y < 5; ++y) {
		let p1: [number, number] = [150 * x, 150 * y];
		let p7: [number, number] = [150 * x + 100, 150 * y];

		ctx.beginPath();
		ctx.moveTo(...p1);
		for (let curve of getCurve(p1, p7)) {
			ctx.bezierCurveTo(...curve);
		}
		ctx.strokeStyle = "#00ff00";
		ctx.stroke();
	}
}*/



const drawGrid = () => {

	ctx.strokeStyle = "black";

	let COLS = 5;
	let ROWS = 5;
	let offsets: { x: number, y: number; }[][] = [];
	for (let x = 0; x <= COLS; ++x) {
		offsets.push([]);
		for (let y = 0; y <= ROWS; ++y) {
			offsets[x][y] = { x: x === 0 || x === COLS ? 0 : Math.random() * 20 - 10, y: y === 0 || y === ROWS ? 0 : Math.random() * 20 - 10 };
		}
	}

	ctx.translate(50, 50);
	ctx.scale(1.7, 1.7);

	for (let x = 0; x <= COLS; ++x) {
		ctx.beginPath();
		ctx.moveTo(x * 100, 0);
		ctx.lineTo(x * 100, ROWS * 100);
		ctx.stroke();
	}
	for (let y = 0; y <= ROWS; ++y) {
		ctx.beginPath();
		ctx.moveTo(0, y * 100);
		ctx.lineTo(COLS * 100, y * 100);
		ctx.stroke();
	}

	/*for (let x = 0; x <= COLS; ++x) {
		ctx.beginPath();
		ctx.moveTo(x * 100 + offsets[x][0].x, 0);
		for (let y = 0; y <= ROWS; ++y) {
			ctx.lineTo(x * 100 + offsets[x][y].x, y * 100 + offsets[x][y].y);
		}
		ctx.strokeStyle = "#ff0000";
		ctx.stroke();
	}*/

	for (let x = 0; x <= COLS; ++x) {
		ctx.beginPath();
		ctx.moveTo(x * 100 + offsets[x][0].x, 0);
		for (let y = 1; y <= ROWS; ++y) {
			if (x === 0 || x === COLS) {
				ctx.lineTo(x * 100 + offsets[x][y].x, y * 100 + offsets[x][y].y);
			} else {
				for (let curve of getCurve([(y - 1) * 100 + offsets[x][y - 1].y, x * 100 + offsets[x][y - 1].x], [y * 100 + offsets[x][y].y, x * 100 + offsets[x][y].x])) {
					console.log(curve);
					ctx.bezierCurveTo(...swivel(curve));
				}
			}
		}
		ctx.strokeStyle = "#00ff00";
		ctx.stroke();
	}

	/*for (let y = 0; y <= ROWS; ++y) {
		ctx.beginPath();
		ctx.moveTo(0, y * 100 + offsets[0][y].y);
		for (let x = 0; x <= COLS; ++x) {
			ctx.lineTo(x * 100 + offsets[x][y].x, y * 100 + offsets[x][y].y);
		}
		ctx.strokeStyle = "#ff0000";
		ctx.stroke();
	}*/

	for (let y = 0; y <= ROWS; ++y) {
		ctx.beginPath();
		ctx.moveTo(0, y * 100 + offsets[0][y].y);
		for (let x = 1; x <= COLS; ++x) {
			if (y === 0 || y === ROWS) {
				ctx.lineTo(x * 100 + offsets[x][y].x, y * 100 + offsets[x][y].y);
			} else {
				for (let curve of getCurve([(x - 1) * 100 + offsets[x - 1][y].x, y * 100 + offsets[x - 1][y].y,], [x * 100 + offsets[x][y].x, y * 100 + offsets[x][y].y])) {
					console.log(curve);
					ctx.bezierCurveTo(...curve);
				}
			}
		}
		ctx.strokeStyle = "#00ff00";
		ctx.stroke();
	}

};

//drawGrid();


const uploadImage = async (e: Event) => {
	let input = e.target as HTMLInputElement;
	if (!input.files?.length) {
		return;
	}
	let file = input.files.item(0)!;
	let base64 = new Uint8Array(await file.arrayBuffer()).toBase64();

	localStorage.setItem("jigsaw-image", base64);

	loadImage();
};
document.getElementById("fileSelect")?.addEventListener("change", uploadImage);

const loadImage = () => {
	let base64 = localStorage.getItem("jigsaw-image");
	if (!base64) return;

	let arr = Uint8Array.fromBase64(base64);
	let img = new Image();
	img.src = URL.createObjectURL(new Blob([arr]));

	let path = new Path2D();
	path.moveTo(0, 0);
	path.lineTo(100, 0);
	path.lineTo(100, 100);
	path.lineTo(0, 100);
	path.closePath();
	img.onload = () => {
		buildJigsaw(img);

	};
};
loadImage();



type Tile = {
	col: number;
	row: number;
	path: Path2D;
};

type Section = {
	offset: { x: number, y: number; };
	tiles: Tile[];
};

type Jigsaw = {
	cols: number;
	rows: number;
	tileWidth: number;
	tileHeight: number;

	sections: Section[];
	image: HTMLImageElement;

	zoom: number,
	offset: { x: number, y: number; };
	activeSection: Section | null;
};

const TILE_BASE = 100;

const SNAP_THRESHOLD = 10;

const tilesNextToEachOther = (t1: Tile, t2: Tile) => {
	if (t1.col >= t2.col - 1 && t1.col <= t2.col + 1 && t1.row === t2.row) {
		return true;
	}
	if (t1.row >= t2.row - 1 && t1.row <= t2.row + 1 && t1.col === t2.col) {
		return true;
	}
	return false;
};

const createTile = (col: number, row: number, offsets: { x: number, y: number; }[][], colPaths: { forward: BezierTuple[], backward: BezierTuple[]; }[][], rowPaths: { forward: BezierTuple[], backward: BezierTuple[]; }[][]): Tile => {
	let path = new Path2D();
	path.moveTo(col * TILE_BASE + offsets[col][row].x, row * TILE_BASE + offsets[col][row].y);
	if (row === 0) {
		path.lineTo((col + 1) * TILE_BASE + offsets[col + 1][row].x, row * TILE_BASE + offsets[col + 1][row].y);
	} else {
		for (let b of rowPaths[col][row - 1].forward) {
			path.bezierCurveTo(...b);
		}
	}
	if (col >= colPaths[0].length) {
		path.lineTo((col + 1) * TILE_BASE + offsets[col + 1][row + 1].x, (row + 1) * TILE_BASE + offsets[col + 1][row + 1].y);
	} else {
		for (let b of colPaths[row][col].forward) {
			path.bezierCurveTo(...swivel(b));
		}
	}
	if (row >= rowPaths[0].length) {
		path.lineTo(col * TILE_BASE + offsets[col][row + 1].x, (row + 1) * TILE_BASE + offsets[col][row + 1].y);
	} else {
		for (let b of rowPaths[col][row].backward) {
			path.bezierCurveTo(...b);
		}
	}
	if (col === 0) {
		path.lineTo(col * TILE_BASE + offsets[col][row].x, row * TILE_BASE + offsets[col][row].y);
	} else {
		for (let b of colPaths[row][col - 1].backward) {
			path.bezierCurveTo(...swivel(b));
		}
	}
	path.closePath();
	return {
		col, row, path
	};
};

const buildJigsaw = (img: HTMLImageElement) => {


	const COLS = 5;
	const ROWS = 5;

	let offsets: { x: number, y: number; }[][] = [];
	for (let x = 0; x <= COLS; ++x) {
		offsets.push([]);
		for (let y = 0; y <= ROWS; ++y) {
			offsets[x][y] = { x: x === 0 || x === COLS ? 0 : Math.random() * 20 - 10, y: y === 0 || y === ROWS ? 0 : Math.random() * 20 - 10 };
		}
	}
	let colPaths: { forward: BezierTuple[], backward: BezierTuple[]; }[][] = [];
	let rowPaths: { forward: BezierTuple[], backward: BezierTuple[]; }[][] = [];
	for (let y = 0; y < ROWS; ++y) {
		colPaths.push([]);
		for (let x = 0; x < COLS - 1; ++x) {
			let curve = getCurve([y * 100 + offsets[x + 1][y].y, (x + 1) * 100 + offsets[x + 1][y].x], [(y + 1) * 100 + offsets[x + 1][y + 1].y, (x + 1) * 100 + offsets[x + 1][y + 1].x]);
			colPaths[y].push(curve);
		}
	}

	for (let x = 0; x < COLS; ++x) {
		rowPaths.push([]);
		for (let y = 0; y < ROWS - 1; ++y) {
			let curve = getCurve([x * 100 + offsets[x][y + 1].x, (y + 1) * 100 + offsets[x][y + 1].y,], [(x + 1) * 100 + offsets[x + 1][y + 1].x, (y + 1) * 100 + offsets[x + 1][y + 1].y]);
			rowPaths[x].push(curve);
		}
	}


	let sections: Section[] = [];
	for (let col = 0; col < COLS; col++) {
		for (let row = 0; row < ROWS; row++) {
			sections.push({
				offset: {
					//x: col * 0.5 * TILE_BASE,
					//y: row * 0.5 * TILE_BASE,
					x: col * 10,// Math.random() * 1.5 * TILE_BASE * COLS,
					y: row * 10,// Math.random() * 1.5 * TILE_BASE * ROWS,
				},
				tiles: [createTile(col, row, offsets, colPaths, rowPaths)],
			});
		}
	}

	let jigsaw: Jigsaw = {
		cols: COLS,
		rows: ROWS,
		tileWidth: img.width / COLS,
		tileHeight: img.height / ROWS,
		sections,
		image: img,
		zoom: 1,
		offset: {
			x: 0,
			y: 0
		},
		activeSection: null,
	};

	drawJigsaw(jigsaw);
	canvas.addEventListener("wheel", (e: WheelEvent) => {

		jigsaw.zoom *= 1 + e.deltaY / -2000;

		jigsaw.zoom = Math.min(Math.max(0.125, jigsaw.zoom), 4);
		drawJigsaw(jigsaw);
	});

	let moveCoords = {
		mouseX: 0,
		mouseY: 0,
		originX: 0,
		originY: 0,
	};
	canvas.addEventListener("mousedown", (e: MouseEvent) => {
		for (let section of jigsaw.sections.toReversed()) {
			for (let tile of section.tiles) {
				let collision = ctx.isPointInPath(tile.path, e.offsetX / jigsaw.zoom - section.offset.x, e.offsetY / jigsaw.zoom - section.offset.y);
				if (collision) {
					jigsaw.activeSection = section;
					//Put the active section on top
					let index = jigsaw.sections.indexOf(jigsaw.activeSection);
					jigsaw.sections.splice(index, 1);
					jigsaw.sections.push(jigsaw.activeSection);
					moveCoords = {
						mouseX: e.offsetX,
						mouseY: e.offsetY,
						originX: jigsaw.activeSection.offset.x,
						originY: jigsaw.activeSection.offset.y,
					};
					return;
				}
			}
		}
	});
	canvas.addEventListener("mousemove", (e: MouseEvent) => {
		if (!jigsaw.activeSection) {
			return;
		}
		jigsaw.activeSection.offset.x = (moveCoords.originX + e.offsetX - moveCoords.mouseX) / jigsaw.zoom;
		jigsaw.activeSection.offset.y = (moveCoords.originY + e.offsetY - moveCoords.mouseY) / jigsaw.zoom;
		drawJigsaw(jigsaw);
	});
	canvas.addEventListener("mouseup", (e: MouseEvent) => {
		if (!jigsaw.activeSection) {
			return;
		}
		let foundSections: Section[] = [];
		for (let otherSection of jigsaw.sections) {
			if (otherSection === jigsaw.activeSection) continue;
			let dx = otherSection.offset.x - jigsaw.activeSection.offset.x;
			let dy = otherSection.offset.y - jigsaw.activeSection.offset.y;
			if (dx * dx + dy * dy < SNAP_THRESHOLD * SNAP_THRESHOLD) {
				let hasNext = jigsaw.activeSection.tiles.some(at => otherSection.tiles.some(ot => tilesNextToEachOther(at, ot)));
				if (hasNext) foundSections.push(otherSection);
			}
		}
		if (foundSections.length) {
			jigsaw.activeSection.offset = foundSections[0]!.offset;
			for (let foundSection of foundSections) {
				jigsaw.activeSection.tiles.push(...foundSection.tiles);
				let index = jigsaw.sections.indexOf(foundSection);
				jigsaw.sections.splice(index, 1);
			}
		}
		jigsaw.activeSection = null;
		drawJigsaw(jigsaw);
	});
};

const drawJigsaw = (jigsaw: Jigsaw) => {
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	ctx.save();
	ctx.scale(jigsaw.zoom, jigsaw.zoom);
	ctx.translate(jigsaw.offset.x, jigsaw.offset.y);
	for (let section of jigsaw.sections) {
		ctx.save();
		ctx.translate(section.offset.x, section.offset.y);

		//TODO Rotate
		ctx.translate(TILE_BASE / 2, TILE_BASE / 2);
		//ctx.rotate(Math.PI / 4);
		ctx.translate(-1 * TILE_BASE / 2, -1 * TILE_BASE / 2);


		for (let tile of section.tiles) {
			ctx.save();
			ctx.strokeStyle = "rgba(0,0,0,0.7)";
			ctx.lineWidth = 3;
			ctx.stroke(tile.path);
			if (section === jigsaw.activeSection) {
				ctx.fillStyle = "rgba(0,0,0,0.5)";
				ctx.translate(5, 5);
				ctx.fill(tile.path);
			}
			ctx.restore();
		}

		for (let tile of section.tiles) {
			ctx.save();
			ctx.clip(tile.path);
			ctx.drawImage(jigsaw.image, 0, 0, jigsaw.cols * TILE_BASE, jigsaw.rows * TILE_BASE);
			ctx.lineJoin = "round";
			ctx.strokeStyle = "rgba(255,255,255,0.2)";
			ctx.lineWidth = 4;
			ctx.stroke(tile.path);
			ctx.strokeStyle = "rgba(0,0,0,0.2)";
			ctx.lineWidth = 1.5;
			ctx.stroke(tile.path);
			ctx.restore();
		}
		ctx.restore();
	}
	ctx.restore();
};