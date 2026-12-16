import './style.css';

let canvas: HTMLCanvasElement = document.getElementById("canvas")! as HTMLCanvasElement;
let ctx = canvas.getContext("2d")!;

canvas.width = parseFloat(getComputedStyle(canvas).width);
canvas.height = parseFloat(getComputedStyle(canvas).height);


const randomOffset = (max: number, rng: () => number) => {
	return rng() * max * 2 - max;
};

type BezierTuple = [number, number, number, number, number, number];

const getCurve = (p1: [number, number], p7: [number, number], rng: () => number) => {
	let direction = rng() < 0.5 ? -1 : 1;


	let pieceBump = randomOffset(10, rng);
	let pipCenter = randomOffset(10, rng);
	let pipLeft = -17 + randomOffset(7, rng);
	let pipRight = 17 + randomOffset(7, rng);
	let pipGap = 15 + randomOffset(5, rng);
	let pipTop = 15 * direction + randomOffset(5, rng);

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

type RandomPaths = {
	offsets: { x: number, y: number; }[][];
	colPaths: { forward: BezierTuple[], backward: BezierTuple[]; }[][];
	rowPaths: { forward: BezierTuple[], backward: BezierTuple[]; }[][];
};

const createRandomPaths = (tileInfo: TileInfo, rng: () => number): RandomPaths => {
	let offsets: { x: number, y: number; }[][] = [];
	for (let x = 0; x <= tileInfo.cols; ++x) {
		offsets.push([]);
		for (let y = 0; y <= tileInfo.rows; ++y) {
			offsets[x]![y] = { x: x === 0 || x === tileInfo.cols ? 0 : randomOffset(10, rng), y: y === 0 || y === tileInfo.rows ? 0 : randomOffset(10, rng) };
		}
	}
	let colPaths: { forward: BezierTuple[], backward: BezierTuple[]; }[][] = [];
	let rowPaths: { forward: BezierTuple[], backward: BezierTuple[]; }[][] = [];
	for (let y = 0; y < tileInfo.rows; ++y) {
		colPaths.push([]);
		for (let x = 0; x < tileInfo.cols - 1; ++x) {
			let curve = getCurve([y * tileInfo.tileHeight + offsets[x + 1]![y]!.y, (x + 1) * tileInfo.tileWidth + offsets[x + 1]![y]!.x], [(y + 1) * tileInfo.tileHeight + offsets[x + 1]![y + 1]!.y, (x + 1) * tileInfo.tileWidth + offsets[x + 1]![y + 1]!.x], rng);
			colPaths[y]!.push(curve);
		}
	}

	for (let x = 0; x < tileInfo.cols; ++x) {
		rowPaths.push([]);
		for (let y = 0; y < tileInfo.rows - 1; ++y) {
			let curve = getCurve([x * tileInfo.tileWidth + offsets[x]![y + 1]!.x, (y + 1) * tileInfo.tileHeight + offsets[x]![y + 1]!.y,], [(x + 1) * tileInfo.tileWidth + offsets[x + 1]![y + 1]!.x, (y + 1) * tileInfo.tileHeight + offsets[x + 1]![y + 1]!.y], rng);
			rowPaths[x]!.push(curve);
		}
	}
	return {
		offsets, colPaths, rowPaths
	};
};

const swivel = (t: BezierTuple): BezierTuple => {
	return [t[1], t[0], t[3], t[2], t[5], t[4]];
};

const uploadImage = async (e: Event) => {
	let input = e.target as HTMLInputElement;
	if (!input.files?.length) {
		return;
	}
	let file = input.files.item(0)!;
	let arr = new Uint8Array(await file.arrayBuffer());

	buildJigsaw(arr);
};
document.getElementById("fileSelect")?.addEventListener("change", uploadImage);




if (!document.fullscreenEnabled) {
	document.getElementById("fullscreen")?.remove();
} else {
	document.getElementById("fullscreen")?.addEventListener("click", (_: MouseEvent) => {
		if (!document.fullscreenElement) {
			document.body.requestFullscreen();
		} else {
			document.exitFullscreen();
		}
	});
}



type Tile = {
	col: number;
	row: number;
	path: Path2D;
	tileId: number;
};

type AABB = {
	minX: number;
	maxX: number;
	minY: number;
	maxY: number;
};

type Section = {
	offset: { x: number, y: number; };
	tiles: Tile[];
	aabb: AABB;
};

type TileInfo = {
	cols: number;
	rows: number;
	tileWidth: number;
	tileHeight: number;
	puzzleWidth: number;
	puzzleHeight: number;
	borderSize: number;
	totalWidth: number;
	totalHeight: number;
};

type Jigsaw = {
	tileInfo: TileInfo;

	sections: Section[];
	image: HTMLImageElement;
	scaledImage: HTMLCanvasElement | null;

	zoom: number,
	offset: { x: number, y: number; };
	activeSection: Section | null;

	seeds: [number, number, number, number];
	imageArray: Uint8Array<ArrayBuffer>;
};

const SNAP_THRESHOLD = 20;

const tilesNextToEachOther = (t1: Tile, t2: Tile) => {
	if (t1.col >= t2.col - 1 && t1.col <= t2.col + 1 && t1.row === t2.row) {
		return true;
	}
	if (t1.row >= t2.row - 1 && t1.row <= t2.row + 1 && t1.col === t2.col) {
		return true;
	}
	return false;
};

const updateAABB = (aabb: AABB, x: number, y: number) => {
	aabb.minX = Math.min(aabb.minX, x);
	aabb.maxX = Math.max(aabb.maxX, x);
	aabb.minY = Math.min(aabb.minY, y);
	aabb.maxY = Math.max(aabb.maxY, y);
};

const joinAABB = (aabb1: AABB, aabb2: AABB) => {
	return {
		minX: Math.min(aabb1.minX, aabb2.minX),
		maxX: Math.max(aabb1.maxX, aabb2.maxX),
		minY: Math.min(aabb1.minY, aabb2.minY),
		maxY: Math.max(aabb1.maxY, aabb2.maxY),
	};
};

const moveTo = (path: Path2D, aabb: AABB, x: number, y: number) => {
	path.moveTo(x, y);
	updateAABB(aabb, x, y);
};
const lineTo = (path: Path2D, aabb: AABB, x: number, y: number) => {
	path.lineTo(x, y);
	updateAABB(aabb, x, y);
};
const bezierCurveTo = (path: Path2D, aabb: AABB, b: BezierTuple) => {
	path.bezierCurveTo(...b);
	updateAABB(aabb, b[4], b[5]);
};

const createTile = (col: number, row: number, paths: RandomPaths, jigsaw: Jigsaw, tileId: number): [Tile, AABB] => {
	let aabb = { minX: Number.MAX_VALUE, maxX: Number.MIN_VALUE, minY: Number.MAX_VALUE, maxY: Number.MIN_VALUE };
	let path = new Path2D();
	moveTo(path, aabb, col * jigsaw.tileInfo.tileWidth + paths.offsets[col]![row]!.x, row * jigsaw.tileInfo.tileHeight + paths.offsets[col]![row]!.y);
	if (row === 0) {
		lineTo(path, aabb, (col + 1) * jigsaw.tileInfo.tileWidth + paths.offsets[col + 1]![row]!.x, row * jigsaw.tileInfo.tileHeight + paths.offsets[col + 1]![row]!.y);
	} else {
		for (let b of paths.rowPaths[col]![row - 1]!.forward) {
			bezierCurveTo(path, aabb, b);
		}
	}
	if (col >= paths.colPaths[0]!.length) {
		lineTo(path, aabb, (col + 1) * jigsaw.tileInfo.tileWidth + paths.offsets[col + 1]![row + 1]!.x, (row + 1) * jigsaw.tileInfo.tileHeight + paths.offsets[col + 1]![row + 1]!.y);
	} else {
		for (let b of paths.colPaths[row]![col]!.forward) {
			bezierCurveTo(path, aabb, swivel(b));
		}
	}
	if (row >= paths.rowPaths[0]!.length) {
		lineTo(path, aabb, col * jigsaw.tileInfo.tileWidth + paths.offsets[col]![row + 1]!.x, (row + 1) * jigsaw.tileInfo.tileHeight + paths.offsets[col]![row + 1]!.y);
	} else {
		for (let b of paths.rowPaths[col]![row]!.backward) {
			bezierCurveTo(path, aabb, b);
		}
	}
	if (col === 0) {
		lineTo(path, aabb, col * jigsaw.tileInfo.tileWidth + paths.offsets[col]![row]!.x, row * jigsaw.tileInfo.tileHeight + paths.offsets[col]![row]!.y);
	} else {
		for (let b of paths.colPaths[row]![col - 1]!.backward) {
			bezierCurveTo(path, aabb, swivel(b));
		}
	}
	path.closePath();
	return [{ col, row, path, tileId }, aabb];
};

const getTileInfo = (aspectRatio: number, targetPieces: number) => {
	const cols = Math.round(Math.sqrt(targetPieces * aspectRatio));
	const rows = Math.round(Math.sqrt(targetPieces / aspectRatio));
	const realAspectRatio = cols / rows;
	const aspectError = aspectRatio / realAspectRatio;
	let tileWidth = 100;
	let tileHeight = 100;
	if (aspectError > 1) {
		tileWidth *= aspectError;
	} else {
		tileHeight /= aspectError;
	}

	const puzzleWidth = cols * tileWidth;
	const puzzleHeight = rows * tileHeight;

	//Border should be at least 3 tiles 
	const borderSize = Math.max(
		0.25 * (Math.sqrt(puzzleWidth * puzzleWidth + 18 * puzzleWidth * puzzleHeight + puzzleHeight * puzzleHeight) - puzzleWidth - puzzleHeight),
		3 * tileWidth,
		3 * tileHeight
	);

	const totalWidth = puzzleWidth + 2 * borderSize;
	const totalHeight = puzzleHeight + 2 * borderSize;

	return { cols, rows, tileWidth, tileHeight, puzzleWidth, puzzleHeight, borderSize, totalWidth, totalHeight };
};

const calculateScaledImage = (jigsaw: Jigsaw) => {
	if (!jigsaw.scaledImage) {
		jigsaw.scaledImage = document.createElement("canvas");
	}
	jigsaw.scaledImage.width = jigsaw.tileInfo.cols * jigsaw.tileInfo.tileWidth * jigsaw.zoom;
	jigsaw.scaledImage.height = jigsaw.tileInfo.rows * jigsaw.tileInfo.tileHeight * jigsaw.zoom;

	const scaledCtx = jigsaw.scaledImage.getContext('2d')!;
	scaledCtx.clearRect(0, 0, jigsaw.scaledImage.width, jigsaw.scaledImage.height);
	scaledCtx.drawImage(jigsaw.image, 0, 0, jigsaw.scaledImage.width, jigsaw.scaledImage.height);
};

const getSectionOffset = (aabb: AABB, tileInfo: TileInfo) => {
	while (true) {
		let x = Math.random() * (tileInfo.totalWidth - aabb.maxX + aabb.minX) - aabb.minX;
		let y = Math.random() * (tileInfo.totalHeight - aabb.maxY + aabb.minY) - aabb.minY;

		if (x + aabb.maxX > tileInfo.borderSize && x + aabb.minX < tileInfo.puzzleWidth + tileInfo.borderSize &&
			y + aabb.maxY > tileInfo.borderSize && y + aabb.minY < tileInfo.puzzleHeight + tileInfo.borderSize
		) {
			continue;
		}

		return { x, y };
	}
};

const shuffleArray = (array: any[]) => {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[array[i], array[j]] = [array[j], array[i]];
	}
};

const sfc32 = (a: number, b: number, c: number, d: number) => {
	return () => {
		a |= 0; b |= 0; c |= 0; d |= 0;
		let t = (a + b | 0) + d | 0;
		d = d + 1 | 0;
		a = b ^ b >>> 9;
		b = c + (c << 3) | 0;
		c = (c << 21 | c >>> 11);
		c = c + t | 0;
		return (t >>> 0) / 4294967296;
	};
};

type SaveState = {
	tileCount: number;
	seeds: [number, number, number, number];
	img: Uint8Array<ArrayBuffer>;
	sections: { tiles: number[], offset: { x: number, y: number; }; }[];
};

const saveState = async (jigsaw: Jigsaw) => {
	const saveObject: SaveState = {
		tileCount: jigsaw.tileInfo.cols * jigsaw.tileInfo.rows,
		seeds: jigsaw.seeds,
		img: jigsaw.imageArray,
		sections: jigsaw.sections.map(s => ({
			tiles: s.tiles.map(t => t.tileId),
			offset: s.offset,
		}))
	};
	const transaction = stateDB.result.transaction("jigsaw-saves", "readwrite");
	const objectStore = transaction.objectStore("jigsaw-saves");
	objectStore.put(saveObject, 1);
};

const getPieces = () => {
	const elem: HTMLInputElement | null = document.getElementById("pieces") as HTMLInputElement;
	if (elem) {
		const value = Number.parseInt(elem.value);
		if (Number.isFinite(value) && value > 0) {
			return value;
		}
	}
	return 100;
};

const buildJigsaw = async (imgArr: Uint8Array<ArrayBuffer>, state?: SaveState) => {
	let img = new Image();
	img.src = URL.createObjectURL(new Blob([imgArr]));

	await img.decode();

	const tileInfo = getTileInfo(img.width / img.height, state?.tileCount ?? getPieces());

	let sections: Section[] = [];

	const seedgen = () => (Math.random() * 2 ** 32) >>> 0;
	let seeds: [number, number, number, number] = state?.seeds ?? [seedgen(), seedgen(), seedgen(), seedgen()];

	let jigsaw: Jigsaw = {
		tileInfo,
		sections,
		image: img,
		imageArray: imgArr,
		zoom: 1,
		offset: {
			x: 0,
			y: 0
		},
		activeSection: null,
		scaledImage: null,
		seeds,
	};

	const rng = sfc32(...seeds);

	const randomPaths = createRandomPaths(tileInfo, rng);

	const tiles = new Map<number, [Tile, AABB]>();

	let tileId = 0;
	for (let col = 0; col < tileInfo.cols; col++) {
		for (let row = 0; row < tileInfo.rows; row++) {
			tiles.set(tileId, createTile(col, row, randomPaths, jigsaw, tileId++));
		}
	}

	if (state) {
		for (let section of state.sections) {
			let sectionTiles = section.tiles.map(t => tiles.get(t)!);
			let aabb = sectionTiles.map(t => t[1]).reduce((a, b) => joinAABB(a, b));
			sections.push({
				offset: section.offset,
				tiles: sectionTiles.map(t => t[0]),
				aabb
			});
		}
	} else {
		for (let [tile, aabb] of tiles.values()) {
			sections.push({
				offset: getSectionOffset(aabb, tileInfo),
				tiles: [tile],
				aabb
			});
		}
		shuffleArray(sections);
	}
	jigsaw.zoom = Math.min(
		canvas.width / tileInfo.totalWidth,
		canvas.height / tileInfo.totalHeight,
	);
	jigsaw.offset = {
		x: (canvas.width / jigsaw.zoom - tileInfo.totalWidth) / 2,
		y: (canvas.height / jigsaw.zoom - tileInfo.totalHeight) / 2
	};
	calculateScaledImage(jigsaw);
	saveState(jigsaw);

	drawJigsaw(jigsaw);
	canvas.addEventListener("wheel", (e: WheelEvent) => {

		let previousZoom = jigsaw.zoom;

		jigsaw.zoom *= 1 + e.deltaY / -1000;

		const minZoom = Math.min(canvas.width / tileInfo.totalWidth, canvas.height / tileInfo.totalHeight);
		const maxZoom = 4;

		jigsaw.zoom = Math.min(Math.max(minZoom, jigsaw.zoom), maxZoom);

		jigsaw.offset.x += e.offsetX * (1 - jigsaw.zoom / previousZoom) / jigsaw.zoom;
		jigsaw.offset.y += e.offsetY * (1 - jigsaw.zoom / previousZoom) / jigsaw.zoom;
		calculateScaledImage(jigsaw);
	});

	let moveCoords = {
		mouseX: 0,
		mouseY: 0,
		originX: 0,
		originY: 0,
	};
	let dragging = false;
	canvas.addEventListener("pointerdown", (e: PointerEvent) => {
		for (let section of jigsaw.sections.toReversed()) {
			for (let tile of section.tiles) {
				let collision = ctx.isPointInPath(tile.path, e.offsetX / jigsaw.zoom - section.offset.x - jigsaw.offset.x, e.offsetY / jigsaw.zoom - section.offset.y - jigsaw.offset.y);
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
		moveCoords = {
			mouseX: e.offsetX,
			mouseY: e.offsetY,
			originX: jigsaw.offset.x,
			originY: jigsaw.offset.y,
		};
		dragging = true;
	});
	canvas.addEventListener("pointermove", (e: PointerEvent) => {
		if (dragging) {
			jigsaw.offset.x = (moveCoords.originX + (e.offsetX - moveCoords.mouseX) / jigsaw.zoom);
			jigsaw.offset.y = (moveCoords.originY + (e.offsetY - moveCoords.mouseY) / jigsaw.zoom);
		}
		if (!jigsaw.activeSection) {
			return;
		}
		jigsaw.activeSection.offset.x = (moveCoords.originX + (e.offsetX - moveCoords.mouseX) / jigsaw.zoom);
		jigsaw.activeSection.offset.y = (moveCoords.originY + (e.offsetY - moveCoords.mouseY) / jigsaw.zoom);
	});
	const mouseUpEvent = (_: PointerEvent) => {
		dragging = false;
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
				jigsaw.activeSection.aabb = joinAABB(jigsaw.activeSection.aabb, foundSection.aabb);
				jigsaw.activeSection.tiles.push(...foundSection.tiles);
				let index = jigsaw.sections.indexOf(foundSection);
				jigsaw.sections.splice(index, 1);
			}
		}
		if (jigsaw.sections.length === 1) {
			alert("Finished");
		}
		jigsaw.activeSection = null;
		saveState(jigsaw);
	};
	canvas.addEventListener("pointerup", mouseUpEvent);
	canvas.addEventListener("pointercancel", mouseUpEvent);
	canvas.addEventListener("pointerout", mouseUpEvent);
	canvas.addEventListener("pointerleave", mouseUpEvent);
	document.addEventListener("keypress", (e: KeyboardEvent) => {
		if (e.key === "w") {
			jigsaw.offset.y += 10 / jigsaw.zoom;
		}
		if (e.key === "s") {
			jigsaw.offset.y -= 10 / jigsaw.zoom;
		}
		if (e.key === "a") {
			jigsaw.offset.x += 10 / jigsaw.zoom;
		}
		if (e.key === "d") {
			jigsaw.offset.x -= 10 / jigsaw.zoom;
		}
	});

	window.addEventListener("resize", () => {
		canvas.width = parseFloat(getComputedStyle(canvas).width);
		canvas.height = parseFloat(getComputedStyle(canvas).height);
	});
};

const drawJigsaw = (jigsaw: Jigsaw) => {

	ctx.clearRect(0, 0, canvas.width, canvas.height);
	ctx.fillStyle = "#555";
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.save();
	ctx.scale(jigsaw.zoom, jigsaw.zoom);
	ctx.translate(jigsaw.offset.x, jigsaw.offset.y);
	for (let section of jigsaw.sections) {
		ctx.save();
		ctx.translate(section.offset.x, section.offset.y);

		//TODO Rotate
		//ctx.translate(TILE_BASE / 2, TILE_BASE / 2);
		//ctx.rotate(Math.PI / 4);
		//ctx.translate(-1 * TILE_BASE / 2, -1 * TILE_BASE / 2);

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
			ctx.drawImage(jigsaw.scaledImage!, 0, 0, jigsaw.tileInfo.cols * jigsaw.tileInfo.tileWidth, jigsaw.tileInfo.rows * jigsaw.tileInfo.tileHeight);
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

	requestAnimationFrame(() => drawJigsaw(jigsaw));
};

const stateDB = window.indexedDB.open("jigsaw-db", 1);
stateDB.onupgradeneeded = () => {
	const db = stateDB.result;
	db.createObjectStore("jigsaw-saves", { autoIncrement: true });
};

const load = () => {
	const transaction = stateDB.result.transaction("jigsaw-saves", "readonly");
	const objectStore = transaction.objectStore("jigsaw-saves");
	const request = objectStore.get(1);
	request.onsuccess = () => {
		if (request.result) {
			const state: SaveState = request.result;
			buildJigsaw(state.img, state);
		}
	};
};
stateDB.onsuccess = () => load();

/*TODO:
	outline of puzzle
	limit boardspace / zoom
	import/settings dialog
	zoom on mobile
	sounds
	anomiation?
	rotation?
	change mouse cursor (move, grab, grabbing)


	QOL:
	transparent overlay of image
	tray for pieces
	filter/highlight pieces by basic form


*/